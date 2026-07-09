import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

// Use service role for webhook — no user context
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.user_id;
      if (!userId) break;

      // Upsert subscription
      await supabase.from("subscriptions").upsert(
        {
          user_id: userId,
          stripe_customer_id: session.customer as string,
          stripe_sub_id: session.subscription as string,
          status: "active",
          plan: "premium",
          current_period_end: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
        },
        { onConflict: "user_id" }
      );

      // Mark profile as premium
      await supabase.from("profiles").update({ is_premium: true }).eq("id", userId);
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await supabase
        .from("subscriptions")
        .update({ status: "canceled", plan: "free" })
        .eq("stripe_sub_id", sub.id);

      // Find user and remove premium
      const { data } = await supabase
        .from("subscriptions")
        .select("user_id")
        .eq("stripe_sub_id", sub.id)
        .single();

      if (data) {
        await supabase.from("profiles").update({ is_premium: false }).eq("id", data.user_id);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}

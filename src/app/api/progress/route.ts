import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { XP_PER_LESSON, XP_PER_CORRECT_ANSWER } from "@/lib/constants";

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { lesson_id, score, max_score } = await req.json();

  const xpEarned = XP_PER_LESSON + score * XP_PER_CORRECT_ANSWER;

  // Save progress (upsert — retaking a lesson updates score)
  const { error: progressError } = await supabase.from("user_progress").upsert(
    {
      user_id: user.id,
      lesson_id,
      score,
      max_score,
      xp_earned: xpEarned,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,lesson_id" }
  );

  if (progressError) {
    return NextResponse.json({ error: progressError.message }, { status: 500 });
  }

  // Update total XP and streak
  const today = new Date().toISOString().split("T")[0];
  const { data: profile } = await supabase
    .from("profiles")
    .select("total_xp, streak_days, last_active_at")
    .eq("id", user.id)
    .single();

  if (profile) {
    const lastActive = profile.last_active_at
      ? new Date(profile.last_active_at).toISOString().split("T")[0]
      : null;

    const yesterday = new Date(Date.now() - 86400 * 1000).toISOString().split("T")[0];

    let newStreak = profile.streak_days;
    if (lastActive === yesterday) {
      newStreak += 1; // consecutive day
    } else if (lastActive !== today) {
      newStreak = 1; // streak broken, restart
    }
    // if lastActive === today, streak stays the same

    await supabase
      .from("profiles")
      .update({
        total_xp: profile.total_xp + xpEarned,
        streak_days: newStreak,
        last_active_at: new Date().toISOString(),
      })
      .eq("id", user.id);
  }

  return NextResponse.json({ xp_earned: xpEarned, success: true });
}

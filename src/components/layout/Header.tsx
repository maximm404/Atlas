"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b border-atlas-border">
      <Link href="/" className="text-lg font-semibold tracking-widest">ATLAS</Link>
      <div className="flex gap-4 items-center">
        <Link href="/courses" className="text-sm text-atlas-muted hover:text-atlas-accent transition">
          Курсы
        </Link>
        {loading ? null : user ? (
          <>
            <Link href="/dashboard" className="text-sm text-atlas-muted hover:text-atlas-accent transition">
              Мой прогресс
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm text-atlas-muted hover:text-atlas-accent transition"
            >
              Выйти
            </button>
            <div className="w-8 h-8 rounded-full bg-atlas-warm/30 flex items-center justify-center text-sm font-medium">
              {user.email?.[0]?.toUpperCase() || "?"}
            </div>
          </>
        ) : (
          <Link
            href="/login"
            className="text-sm px-4 py-2 bg-atlas-accent text-atlas-bg rounded-lg font-medium hover:bg-atlas-warm transition"
          >
            Войти
          </Link>
        )}
      </div>
    </nav>
  );
}

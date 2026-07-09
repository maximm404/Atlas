import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  // If not logged in, show a prompt
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <h1 className="text-3xl font-bold mb-4">Войди, чтобы продолжить</h1>
        <p className="text-atlas-muted mb-8">
          Авторизация пока в разработке. Начни с просмотра курсов.
        </p>
        <Link
          href="/courses"
          className="px-6 py-3 bg-atlas-accent text-atlas-bg rounded-lg font-medium hover:bg-atlas-warm transition"
        >
          Смотреть курсы
        </Link>
      </div>
    );
  }

  // Fetch profile + progress
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: courses } = await supabase
    .from("courses")
    .select("*")
    .order("sort_order");

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-atlas-border">
        <Link href="/" className="text-lg font-semibold tracking-widest">ATLAS</Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-atlas-muted">{profile?.display_name}</span>
          <div className="w-8 h-8 rounded-full bg-atlas-warm/30 flex items-center justify-center text-sm font-medium">
            {profile?.display_name?.[0]?.toUpperCase() || "?"}
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            [profile?.total_xp || 0, "XP"],
            [profile?.streak_days || 0, "Дней подряд"],
            ["Новичок", "Уровень"],
          ].map(([value, label]) => (
            <div key={String(label)} className="p-4 bg-atlas-card border border-atlas-border rounded-xl text-center">
              <div className="text-xl font-bold">{value}</div>
              <div className="text-xs text-atlas-muted mt-1">{label}</div>
            </div>
          ))}
        </div>

        <h2 className="text-xl font-semibold mb-4">Продолжить обучение</h2>
        <div className="space-y-3">
          {courses?.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.slug}`}
              className="block p-4 bg-atlas-card border border-atlas-border rounded-xl hover:border-atlas-muted transition"
            >
              <span className="font-medium">{course.title}</span>
              <span className="text-atlas-muted text-sm ml-2">→</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

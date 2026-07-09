import { redirect } from "next/navigation";
import Link from "next/link";
import Header from "@/components/layout/Header";
import { createServerSupabase } from "@/lib/supabase/server";
import { getUserLevel, getNextLevel } from "@/lib/constants";

export default async function DashboardPage() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: courses } = await supabase
    .from("courses")
    .select("*")
    .order("sort_order");

  const { data: progress } = await supabase
    .from("user_progress")
    .select("lesson_id, xp_earned")
    .eq("user_id", user.id);

  const completedLessonIds = new Set(progress?.map((p) => p.lesson_id) || []);
  const level = getUserLevel(profile?.total_xp || 0);
  const nextLevel = getNextLevel(profile?.total_xp || 0);

  return (
    <div className="min-h-screen">
      <Header />

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-2xl font-bold mb-8">
          Привет, {profile?.display_name || user.email?.split("@")[0]} 👋
        </h1>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <div className="p-4 bg-atlas-card border border-atlas-border rounded-xl text-center">
            <div className="text-xl font-bold">{profile?.total_xp || 0}</div>
            <div className="text-xs text-atlas-muted mt-1">XP</div>
          </div>
          <div className="p-4 bg-atlas-card border border-atlas-border rounded-xl text-center">
            <div className="text-xl font-bold">{profile?.streak_days || 0}</div>
            <div className="text-xs text-atlas-muted mt-1">Дней подряд</div>
          </div>
          <div className="p-4 bg-atlas-card border border-atlas-border rounded-xl text-center">
            <div className="text-xl font-bold">{level.title}</div>
            <div className="text-xs text-atlas-muted mt-1">Уровень {level.level}</div>
          </div>
        </div>

        {/* XP Progress bar */}
        {nextLevel && (
          <div className="mb-10">
            <div className="flex justify-between text-xs text-atlas-muted mb-1">
              <span>{level.title}</span>
              <span>{nextLevel.title} — {nextLevel.xp} XP</span>
            </div>
            <div className="w-full h-2 bg-atlas-border rounded-full overflow-hidden">
              <div
                className="h-full bg-atlas-warm rounded-full transition-all"
                style={{
                  width: `${Math.min(100, ((profile?.total_xp || 0) - level.xp) / (nextLevel.xp - level.xp) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        <h2 className="text-xl font-semibold mb-4">Курсы</h2>
        <div className="space-y-3">
          {courses?.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.slug}`}
              className="flex items-center justify-between p-4 bg-atlas-card border border-atlas-border rounded-xl hover:border-atlas-muted transition"
            >
              <div>
                <span className="font-medium">{course.title}</span>
                {course.is_premium && (
                  <span className="ml-2 text-xs px-2 py-0.5 bg-atlas-warm/20 text-atlas-warm rounded-md">
                    Premium
                  </span>
                )}
              </div>
              <span className="text-atlas-muted text-sm">→</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

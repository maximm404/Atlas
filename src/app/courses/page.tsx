import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function CoursesPage() {
  const supabase = await createServerSupabase();
  const { data: courses } = await supabase
    .from("courses")
    .select("*")
    .order("sort_order");

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-atlas-border">
        <Link href="/" className="text-lg font-semibold tracking-widest">ATLAS</Link>
        <Link
          href="/dashboard"
          className="text-sm px-4 py-2 bg-atlas-accent text-atlas-bg rounded-lg font-medium hover:bg-atlas-warm transition"
        >
          Войти
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Курсы</h1>
        <p className="text-atlas-muted mb-8">Выбери направление и начни изучать моду</p>

        <div className="space-y-4">
          {courses?.map((course) => (
            <Link
              key={course.id}
              href={`/courses/${course.slug}`}
              className="block p-6 bg-atlas-card border border-atlas-border rounded-xl hover:border-atlas-muted transition group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold group-hover:text-atlas-warm transition">
                    {course.title}
                  </h2>
                  <p className="text-atlas-muted mt-1">{course.description}</p>
                </div>
                {course.is_premium && (
                  <span className="text-xs px-2 py-1 bg-atlas-warm/20 text-atlas-warm rounded-md shrink-0">
                    Premium
                  </span>
                )}
              </div>
              <div className="mt-4 text-sm text-atlas-muted">
                Начать →
              </div>
            </Link>
          ))}

          {(!courses || courses.length === 0) && (
            <p className="text-atlas-muted text-center py-12">
              Курсы не найдены. Убедись, что seed.sql выполнен в Supabase.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

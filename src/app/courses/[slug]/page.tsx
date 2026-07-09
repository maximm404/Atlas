import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function CoursePage({ params }: { params: { slug: string } }) {
  const supabase = await createServerSupabase();

  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", params.slug)
    .single();

  if (!course) return notFound();

  const { data: lessons } = await supabase
    .from("lessons")
    .select("id, slug, title, sort_order")
    .eq("course_id", course.id)
    .order("sort_order");

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-atlas-border">
        <Link href="/courses" className="text-lg font-semibold tracking-widest">ATLAS</Link>
        <Link href="/courses" className="text-sm text-atlas-muted hover:text-atlas-accent transition">
          ← Все курсы
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-12">
        {course.is_premium && (
          <span className="text-xs px-2 py-1 bg-atlas-warm/20 text-atlas-warm rounded-md">
            Premium
          </span>
        )}
        <h1 className="text-3xl font-bold mt-2 mb-2">{course.title}</h1>
        <p className="text-atlas-muted mb-8">{course.description}</p>

        <div className="space-y-3">
          {lessons?.map((lesson, i) => (
            <Link
              key={lesson.id}
              href={`/courses/${course.slug}/${lesson.slug}`}
              className="flex items-center gap-4 p-4 bg-atlas-card border border-atlas-border rounded-xl hover:border-atlas-muted transition group"
            >
              <span className="w-8 h-8 flex items-center justify-center rounded-full bg-atlas-border text-sm font-medium shrink-0">
                {i + 1}
              </span>
              <span className="font-medium group-hover:text-atlas-warm transition">
                {lesson.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

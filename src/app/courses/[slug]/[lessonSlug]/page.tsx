"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { ContentBlock, Question } from "@/types";

export default function LessonPage({
  params,
}: {
  params: { slug: string; lessonSlug: string };
}) {
  const [lesson, setLesson] = useState<any>(null);
  const [course, setCourse] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();

      const { data: courseData } = await supabase
        .from("courses")
        .select("*")
        .eq("slug", params.slug)
        .single();

      if (!courseData) return;
      setCourse(courseData);

      const { data: lessonData } = await supabase
        .from("lessons")
        .select("*")
        .eq("course_id", courseData.id)
        .eq("slug", params.lessonSlug)
        .single();

      if (!lessonData) return;
      setLesson(lessonData);

      const { data: questionData } = await supabase
        .from("questions")
        .select("*")
        .eq("lesson_id", lessonData.id)
        .order("sort_order");

      setQuestions(questionData || []);
      setLoading(false);
    }
    load();
  }, [params.slug, params.lessonSlug]);

  const handleAnswer = (questionId: number, optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const [xpEarned, setXpEarned] = useState(0);

  const handleSubmit = async () => {
    setSubmitted(true);

    // Save progress
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lesson_id: lesson.id,
          score: questions.filter((q) => answers[q.id] === q.correct_index).length,
          max_score: questions.length,
        }),
      });
      const data = await res.json();
      if (data.xp_earned) setXpEarned(data.xp_earned);
    } catch {
      // Not logged in or error — ignore
    }
  };

  const score = questions.filter((q) => answers[q.id] === q.correct_index).length;
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-atlas-muted">
        Загрузка...
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center text-atlas-muted">
        Урок не найден
      </div>
    );
  }

  const content: ContentBlock[] = lesson.content || [];

  return (
    <div className="min-h-screen">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-atlas-border">
        <Link href={`/courses/${params.slug}`} className="text-lg font-semibold tracking-widest">
          ATLAS
        </Link>
        <Link
          href={`/courses/${params.slug}`}
          className="text-sm text-atlas-muted hover:text-atlas-accent transition"
        >
          ← К урокам
        </Link>
      </nav>

      <article className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-8">{lesson.title}</h1>

        {/* Content blocks */}
        <div className="space-y-6">
          {content.map((block, i) => {
            switch (block.type) {
              case "heading":
                return (
                  <h2 key={i} className="text-xl font-semibold mt-8">
                    {block.value}
                  </h2>
                );
              case "text":
                return (
                  <p key={i} className="text-atlas-accent/90 leading-relaxed">
                    {block.value}
                  </p>
                );
              case "fact":
                return (
                  <div
                    key={i}
                    className="p-4 bg-atlas-warm/10 border border-atlas-warm/20 rounded-xl text-sm"
                  >
                    <span className="font-medium text-atlas-warm">Факт: </span>
                    {block.value}
                  </div>
                );
              case "image":
                return (
                  <figure key={i} className="my-4">
                    <img
                      src={block.url}
                      alt={block.caption || ""}
                      className="rounded-xl w-full"
                    />
                    {block.caption && (
                      <figcaption className="text-xs text-atlas-muted mt-2 text-center">
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              case "quote":
                return (
                  <blockquote
                    key={i}
                    className="border-l-2 border-atlas-warm pl-4 italic text-atlas-muted"
                  >
                    {block.value}
                    {block.author && (
                      <footer className="mt-1 text-xs not-italic">— {block.author}</footer>
                    )}
                  </blockquote>
                );
              case "quiz": {
                const q = questions.find((qu) => qu.id === block.question_id);
                if (!q) return null;
                return (
                  <div
                    key={i}
                    className="p-6 bg-atlas-card border border-atlas-border rounded-xl mt-8"
                  >
                    <p className="font-medium mb-4">{q.question_text}</p>
                    <div className="space-y-2">
                      {q.options.map((option: string, oi: number) => {
                        const selected = answers[q.id] === oi;
                        const isCorrect = q.correct_index === oi;
                        let style =
                          "w-full text-left p-3 rounded-lg border transition text-sm ";

                        if (submitted) {
                          if (isCorrect) {
                            style += "border-green-500/50 bg-green-500/10 text-green-400";
                          } else if (selected && !isCorrect) {
                            style += "border-red-500/50 bg-red-500/10 text-red-400";
                          } else {
                            style += "border-atlas-border text-atlas-muted";
                          }
                        } else if (selected) {
                          style += "border-atlas-warm bg-atlas-warm/10 text-atlas-accent";
                        } else {
                          style +=
                            "border-atlas-border text-atlas-accent/80 hover:border-atlas-muted";
                        }

                        return (
                          <button
                            key={oi}
                            onClick={() => handleAnswer(q.id, oi)}
                            className={style}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }
              default:
                return null;
            }
          })}
        </div>

        {/* Submit / Results */}
        {questions.length > 0 && (
          <div className="mt-10">
            {!submitted ? (
              <button
                onClick={handleSubmit}
                disabled={!allAnswered}
                className="w-full py-3 bg-atlas-accent text-atlas-bg rounded-xl font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-atlas-warm transition"
              >
                Проверить ответы
              </button>
            ) : (
              <div className="text-center space-y-4">
                <div className="text-2xl font-bold">
                  {score}/{questions.length}
                </div>
                <p className="text-atlas-muted">
                  {score === questions.length
                    ? "Отлично! Всё верно."
                    : `Правильных ответов: ${score} из ${questions.length}`}
                </p>
                {xpEarned > 0 && (
                  <p className="text-atlas-warm font-medium">+{xpEarned} XP</p>
                )}
                <Link
                  href={`/courses/${params.slug}`}
                  className="inline-block px-6 py-3 bg-atlas-card border border-atlas-border rounded-xl hover:border-atlas-muted transition"
                >
                  Вернуться к курсу
                </Link>
              </div>
            )}
          </div>
        )}
      </article>
    </div>
  );
}

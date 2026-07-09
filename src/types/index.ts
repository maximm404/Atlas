// ============================================
// ATLAS MVP — TypeScript Types
// ============================================

// ── Database row types ──────────────────────

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  is_premium: boolean;
  streak_days: number;
  total_xp: number;
  last_active_at: string;
  created_at: string;
}

export interface Course {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  image_url: string | null;
  is_premium: boolean;
  sort_order: number;
  created_at: string;
}

export interface Lesson {
  id: number;
  course_id: number;
  slug: string;
  title: string;
  content: ContentBlock[];
  sort_order: number;
  created_at: string;
}

export interface Question {
  id: number;
  lesson_id: number;
  question_text: string;
  image_url: string | null;
  options: string[];
  correct_index: number;
  question_type: "single" | "image";
  sort_order: number;
}

export interface UserProgress {
  id: number;
  user_id: string;
  lesson_id: number;
  score: number;
  max_score: number;
  xp_earned: number;
  completed_at: string;
}

export interface Subscription {
  id: number;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_sub_id: string | null;
  status: "active" | "inactive" | "canceled" | "past_due";
  plan: "free" | "student" | "premium" | "lifetime";
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
}

// ── Lesson content blocks ───────────────────

export type ContentBlock =
  | { type: "text"; value: string }
  | { type: "heading"; value: string }
  | { type: "image"; url: string; caption?: string }
  | { type: "quote"; value: string; author?: string }
  | { type: "fact"; value: string }
  | { type: "quiz"; question_id: number };

// ── Aggregated views ────────────────────────

export interface CourseProgress extends Course {
  total_lessons: number;
  completed_lessons: number;
  course_xp: number;
}

export interface LessonWithQuestions extends Lesson {
  questions: Question[];
}

export interface CourseWithLessons extends Course {
  lessons: (Lesson & { completed?: boolean })[];
}

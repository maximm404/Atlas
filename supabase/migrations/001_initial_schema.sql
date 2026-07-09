-- ============================================
-- ATLAS MVP — Database Schema
-- Supabase (PostgreSQL)
-- ============================================

-- ────────────────────────────────────────────
-- 1. PROFILES (extends Supabase auth.users)
-- ────────────────────────────────────────────
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text not null,
  display_name  text,
  avatar_url    text,
  is_premium    boolean not null default false,
  streak_days   int not null default 0,
  total_xp      int not null default 0,
  last_active_at timestamptz default now(),
  created_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ────────────────────────────────────────────
-- 2. COURSES
-- ────────────────────────────────────────────
create table public.courses (
  id          serial primary key,
  slug        text unique not null,
  title       text not null,
  description text,
  image_url   text,
  is_premium  boolean not null default false,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

alter table public.courses enable row level security;
create policy "Courses are readable by everyone"
  on public.courses for select using (true);


-- ────────────────────────────────────────────
-- 3. LESSONS
-- ────────────────────────────────────────────
create table public.lessons (
  id          serial primary key,
  course_id   int not null references public.courses(id) on delete cascade,
  slug        text not null,
  title       text not null,
  -- content stored as JSON blocks:
  -- [{ "type": "text", "value": "..." },
  --  { "type": "image", "url": "...", "caption": "..." },
  --  { "type": "quiz", "question_id": 5 }]
  content     jsonb not null default '[]'::jsonb,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now(),

  unique (course_id, slug)
);

alter table public.lessons enable row level security;
create policy "Lessons are readable by everyone"
  on public.lessons for select using (true);

create index idx_lessons_course on public.lessons(course_id, sort_order);


-- ────────────────────────────────────────────
-- 4. QUESTIONS (quiz inside lessons)
-- ────────────────────────────────────────────
create table public.questions (
  id              serial primary key,
  lesson_id       int not null references public.lessons(id) on delete cascade,
  question_text   text not null,
  image_url       text,
  -- options as JSON array: ["Option A", "Option B", "Option C", "Option D"]
  options         jsonb not null,
  -- index of correct answer (0-based)
  correct_index   int not null,
  -- "single" | "image" (expandable later)
  question_type   text not null default 'single',
  sort_order      int not null default 0
);

alter table public.questions enable row level security;
create policy "Questions are readable by everyone"
  on public.questions for select using (true);

create index idx_questions_lesson on public.questions(lesson_id, sort_order);


-- ────────────────────────────────────────────
-- 5. USER PROGRESS
-- ────────────────────────────────────────────
create table public.user_progress (
  id            serial primary key,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  lesson_id     int not null references public.lessons(id) on delete cascade,
  score         int not null default 0,   -- correct answers count
  max_score     int not null default 0,   -- total questions
  xp_earned     int not null default 0,
  completed_at  timestamptz not null default now(),

  unique (user_id, lesson_id)
);

alter table public.user_progress enable row level security;

create policy "Users can read own progress"
  on public.user_progress for select
  using (auth.uid() = user_id);

create policy "Users can insert own progress"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update own progress"
  on public.user_progress for update
  using (auth.uid() = user_id);

create index idx_progress_user on public.user_progress(user_id);


-- ────────────────────────────────────────────
-- 6. SUBSCRIPTIONS
-- ────────────────────────────────────────────
create table public.subscriptions (
  id                  serial primary key,
  user_id             uuid not null references public.profiles(id) on delete cascade,
  stripe_customer_id  text,
  stripe_sub_id       text,
  status              text not null default 'inactive',  -- active | inactive | canceled | past_due
  plan                text not null default 'free',      -- free | student | premium | lifetime
  current_period_end  timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

create policy "Users can read own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create index idx_subs_user on public.subscriptions(user_id);


-- ────────────────────────────────────────────
-- 7. HELPER VIEWS
-- ────────────────────────────────────────────

-- course progress for current user
create or replace view public.course_progress as
select
  c.id as course_id,
  c.title,
  c.slug,
  c.image_url,
  c.is_premium,
  count(l.id) as total_lessons,
  count(up.id) as completed_lessons,
  coalesce(sum(up.xp_earned), 0) as course_xp
from public.courses c
left join public.lessons l on l.course_id = c.id
left join public.user_progress up
  on up.lesson_id = l.id and up.user_id = auth.uid()
group by c.id, c.title, c.slug, c.image_url, c.is_premium;

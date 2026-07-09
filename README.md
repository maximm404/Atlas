# ATLAS — Fashion Education Platform (MVP)

## Stack
- **Frontend + API**: Next.js 14 (App Router)
- **Auth + DB + Storage**: Supabase
- **Payments**: Stripe
- **Deploy**: Vercel
- **Styling**: Tailwind CSS

## Project Structure

```
atlas/
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql     # DB schema (run in Supabase SQL editor)
│
├── src/
│   ├── app/                           # Next.js App Router
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Landing / Home
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   ├── dashboard/page.tsx         # Main screen after login
│   │   ├── courses/
│   │   │   ├── page.tsx               # All courses
│   │   │   └── [slug]/
│   │   │       ├── page.tsx           # Course detail
│   │   │       └── [lessonSlug]/
│   │   │           └── page.tsx       # Lesson view + quiz
│   │   ├── profile/page.tsx
│   │   ├── pricing/page.tsx           # Subscription plans
│   │   └── api/
│   │       ├── stripe/
│   │       │   ├── checkout/route.ts  # Create Stripe checkout session
│   │       │   └── webhook/route.ts   # Stripe webhook handler
│   │       └── progress/route.ts      # Save lesson completion
│   │
│   ├── components/
│   │   ├── ui/                        # Generic UI (Button, Card, etc.)
│   │   ├── layout/                    # Header, Sidebar, Footer
│   │   ├── course/                    # CourseCard, CourseList
│   │   ├── lesson/                    # LessonContent, ContentBlock
│   │   └── quiz/                      # QuizCard, QuizOption, QuizResult
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts              # Browser Supabase client
│   │   │   ├── server.ts              # Server Supabase client
│   │   │   └── middleware.ts          # Auth middleware
│   │   ├── stripe.ts                  # Stripe helpers
│   │   └── constants.ts               # XP values, plan limits, etc.
│   │
│   └── types/
│       └── index.ts                   # TypeScript types
│
├── public/
│   └── images/
│
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Quick Start

```bash
# 1. Install deps
npm install

# 2. Copy env
cp .env.local.example .env.local
# Fill in Supabase + Stripe keys

# 3. Run migration
# Go to Supabase Dashboard → SQL Editor → paste 001_initial_schema.sql → Run

# 4. Seed data
# Go to Supabase Dashboard → SQL Editor → paste seed.sql → Run

# 5. Dev server
npm run dev
```

## Env Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

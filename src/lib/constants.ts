// ── XP ──────────────────────────────────────
export const XP_PER_LESSON = 50;
export const XP_PER_CORRECT_ANSWER = 10;
export const XP_STREAK_BONUS = 20; // bonus per day of streak

// ── Levels (XP thresholds) ──────────────────
export const LEVELS = [
  { level: 1, title: "Новичок", xp: 0 },
  { level: 2, title: "Ученик", xp: 200 },
  { level: 3, title: "Знаток", xp: 500 },
  { level: 4, title: "Эксперт", xp: 1200 },
  { level: 5, title: "Мастер", xp: 2500 },
  { level: 6, title: "Гуру моды", xp: 5000 },
] as const;

export function getUserLevel(xp: number) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].xp) return LEVELS[i];
  }
  return LEVELS[0];
}

export function getNextLevel(xp: number) {
  const current = getUserLevel(xp);
  const nextIdx = LEVELS.findIndex((l) => l.level === current.level) + 1;
  return nextIdx < LEVELS.length ? LEVELS[nextIdx] : null;
}

// ── Plans ───────────────────────────────────
export const PLANS = {
  free: { name: "Free", price: 0, features: ["3 курса", "Базовые тесты", "Streak"] },
  student: {
    name: "Student",
    price: 299, // руб/мес или $2.99
    features: ["Все курсы", "Расширенные тесты", "Streak + XP бонусы"],
  },
  premium: {
    name: "Premium",
    price: 599,
    features: ["Все курсы", "AI-наставник", "Сертификаты", "Без рекламы"],
  },
  lifetime: {
    name: "Lifetime",
    price: 4990,
    features: ["Всё из Premium", "Навсегда", "Ранний доступ к новым курсам"],
  },
} as const;

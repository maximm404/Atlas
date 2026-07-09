import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-atlas-border">
        <span className="text-lg font-semibold tracking-widest">ATLAS</span>
        <div className="flex gap-4 items-center">
          <Link href="/courses" className="text-sm text-atlas-muted hover:text-atlas-accent transition">
            Курсы
          </Link>
          <Link
            href="/dashboard"
            className="text-sm px-4 py-2 bg-atlas-accent text-atlas-bg rounded-lg font-medium hover:bg-atlas-warm transition"
          >
            Войти
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6">
        <p className="text-atlas-muted text-sm tracking-widest uppercase mb-4">
          Образовательная платформа
        </p>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
          Изучай моду
          <br />
          <span className="text-atlas-warm">осознанно</span>
        </h1>
        <p className="text-atlas-muted text-lg max-w-xl mb-10">
          От Alexander McQueen до Баухауса. Короткие уроки, тесты
          и персональный маршрут обучения — каждый день.
        </p>
        <div className="flex gap-4">
          <Link
            href="/courses"
            className="px-6 py-3 bg-atlas-accent text-atlas-bg rounded-lg font-medium hover:bg-atlas-warm transition"
          >
            Начать бесплатно
          </Link>
          <Link
            href="/courses"
            className="px-6 py-3 border border-atlas-border rounded-lg text-atlas-muted hover:border-atlas-muted transition"
          >
            Смотреть курсы
          </Link>
        </div>

        {/* Stats */}
        <div className="flex gap-12 mt-20 text-center">
          {[
            ["3", "Курса"],
            ["9", "Уроков"],
            ["15", "Тестов"],
          ].map(([num, label]) => (
            <div key={label}>
              <div className="text-3xl font-bold">{num}</div>
              <div className="text-sm text-atlas-muted">{label}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-atlas-muted text-xs py-6 border-t border-atlas-border">
        ATLAS © 2026
      </footer>
    </div>
  );
}

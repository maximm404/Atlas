"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("code");
    if (code) {
      const supabase = createClient();
      supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (!error) {
          router.push("/dashboard");
        } else {
          setError("Ссылка истекла. Попробуй ещё раз.");
          setChecking(false);
        }
      });
    } else {
      setChecking(false);
    }
  }, [searchParams, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });

    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center text-atlas-muted">
        Входим...
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        {sent ? (
          <div className="text-center">
            <div className="text-4xl mb-4">✉️</div>
            <h1 className="text-2xl font-bold mb-2">Проверь почту</h1>
            <p className="text-atlas-muted">
              Мы отправили ссылку для входа на <span className="text-atlas-accent">{email}</span>.
              Нажми на неё, чтобы войти.
            </p>
            <button
              onClick={() => { setSent(false); setEmail(""); }}
              className="mt-6 text-sm text-atlas-muted hover:text-atlas-accent transition"
            >
              Использовать другой email
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold mb-2 text-center">Войти в ATLAS</h1>
            <p className="text-atlas-muted text-center mb-8">
              Введи email — пришлём ссылку для входа
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                className="w-full px-4 py-3 bg-atlas-card border border-atlas-border rounded-xl text-atlas-accent placeholder:text-atlas-muted focus:outline-none focus:border-atlas-warm transition"
              />

              {error && (
                <p className="text-red-400 text-sm">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full py-3 bg-atlas-accent text-atlas-bg rounded-xl font-medium disabled:opacity-50 hover:bg-atlas-warm transition"
              >
                {loading ? "Отправляем..." : "Получить ссылку"}
              </button>
            </form>

            <p className="text-xs text-atlas-muted text-center mt-6">
              Нет аккаунта? Он создастся автоматически при первом входе.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="flex items-center justify-between px-6 py-4 border-b border-atlas-border">
        <Link href="/" className="text-lg font-semibold tracking-widest">ATLAS</Link>
      </nav>
      <Suspense fallback={<div className="flex-1 flex items-center justify-center text-atlas-muted">Загрузка...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
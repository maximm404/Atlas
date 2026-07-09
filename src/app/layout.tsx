import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ATLAS — Изучай моду",
  description: "Образовательная платформа о моде и дизайне",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-atlas-bg text-atlas-accent antialiased">
        {children}
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Geologica, JetBrains_Mono } from "next/font/google";
import { Shell } from "@/components/shell";
import { SearchDialog } from "@/components/search";
import { getNav, getSearchIndex } from "@/lib/materials";
import "./globals.css";

// Шрифтовая пара стиля «Технический»: Geologica для текста, JetBrains Mono для кода и цифр (Т1)
const geologica = Geologica({ subsets: ["latin", "cyrillic"], variable: "--f-geologica", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin", "cyrillic"], variable: "--f-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Sobes — подготовка к собеседованиям", template: "%s — Sobes" },
  description: "Вопросы с собеседований Java-разработчика: подробный ответ, краткий ответ и код.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0e0f17" },
    { media: "(prefers-color-scheme: light)", color: "#f5f6ff" },
  ],
};

// Тема из переключателя ставится до первой отрисовки, иначе страница мигнёт системной темой
const themeScript = `try{var t=localStorage.getItem("sobes.theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${geologica.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell nav={getNav()}>{children}</Shell>
        <SearchDialog items={getSearchIndex()} />
      </body>
    </html>
  );
}

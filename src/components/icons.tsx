// Иконки одного набора (О7): линейные, 24 × 24, толщина из стиля (--s-icon-stroke).
// Раздел выбирает иконку по имени в своём meta.json ("icon": "coffee"); неизвестное имя — папка.
// Новая иконка — новая запись в PATHS: контуры рисуются в сетке 24 × 24, без заливки.

const PATHS: Record<string, string[]> = {
  // Разделы
  coffee: ["M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z", "M16 12h1.5a2.5 2.5 0 0 1 0 5H16", "M8 3c-.6 1 .6 2 0 4", "M12 3c-.6 1 .6 2 0 4"],
  leaf: ["M5 21c.5-4.5 2.5-8 7-10", "M9 18c6.2 0 10.5-3.3 11-12V4h-4C9 4 7 8 7 12c0 1.5.5 4 2 6z"],
  database: ["M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z", "M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6", "M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"],
  network: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M3.6 9h16.8", "M3.6 15h16.8", "M11.5 3a17 17 0 0 0 0 18", "M12.5 3a17 17 0 0 1 0 18"],
  cpu: ["M6 6h12v12H6z", "M10 10h4v4h-4z", "M9 2v4", "M15 2v4", "M9 18v4", "M15 18v4", "M2 9h4", "M2 15h4", "M18 9h4", "M18 15h4"],
  box: ["M12 3l8 4.5v9L12 21l-8-4.5v-9z", "M12 12l8-4.5", "M12 12v9", "M12 12 4 7.5"],
  branch: ["M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M7 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M17 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "M7 8v8", "M17 8a6 6 0 0 1-6 6H7"],
  puzzle: ["M4 7h3a1 1 0 0 0 1-1V5a2 2 0 0 1 4 0v1a1 1 0 0 0 1 1h3a1 1 0 0 1 1 1v3a1 1 0 0 0 1 1h1a2 2 0 0 1 0 4h-1a1 1 0 0 0-1 1v3a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1v-1a2 2 0 0 0-4 0v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a2 2 0 0 0 0-4H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1"],
  algorithm: ["M4 6h7", "M4 12h10", "M4 18h16", "M15 3l3 3-3 3", "M18 9l3 3-3 3"],
  shield: ["M12 3a12 12 0 0 0 8.5 3A12 12 0 0 1 12 21 12 12 0 0 1 3.5 6 12 12 0 0 0 12 3"],
  folder: ["M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2"],

  // Интерфейс
  search: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", "M21 21l-4.3-4.3"],
  shuffle: ["M18 4l3 3-3 3", "M18 20l3-3-3-3", "M3 7h3a5 5 0 0 1 5 5 5 5 0 0 0 5 5h5", "M21 7h-5a5 5 0 0 0-3 1", "M3 17h3a5 5 0 0 0 3-1"],
  sun: ["M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M12 2v2", "M12 20v2", "M4.9 4.9l1.4 1.4", "M17.7 17.7l1.4 1.4", "M2 12h2", "M20 12h2", "M4.9 19.1l1.4-1.4", "M17.7 6.3l1.4-1.4"],
  moon: ["M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"],
  home: ["M3 11 12 4l9 7", "M5 10v10h5v-6h4v6h5V10"],
  menu: ["M4 6h16", "M4 12h16", "M4 18h10"],
  close: ["M18 6 6 18", "M6 6l12 12"],
  check: ["M5 12l5 5L20 7"],
  checkCircle: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M8.5 12l2.5 2.5 5-5"],
  repeat: ["M4 12V9a3 3 0 0 1 3-3h13", "M17 3l3 3-3 3", "M20 12v3a3 3 0 0 1-3 3H4", "M7 21l-3-3 3-3"],
  circle: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z"],
  arrowLeft: ["M19 12H5", "M11 18l-6-6", "M11 6l-6 6"],
  arrowRight: ["M5 12h14", "M13 18l6-6", "M13 6l6 6"],
  chevron: ["M9 6l6 6-6 6"],
  book: ["M3 19a9 9 0 0 1 9 0 9 9 0 0 1 9 0", "M3 6a9 9 0 0 1 9 0 9 9 0 0 1 9 0", "M3 6v13", "M12 6v13", "M21 6v13"],
  message: ["M8 9h8", "M8 13h6", "M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-5 3v-3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"],
  code: ["M7 8l-4 4 4 4", "M17 8l4 4-4 4", "M14 4l-4 16"],
  copy: ["M8 8h12v12H8z", "M16 8V4H4v12h4"],
  play: ["M7 4v16l13-8z"],
  list: ["M9 6h11", "M9 12h11", "M9 18h11", "M5 6h.01", "M5 12h.01", "M5 18h.01"],
};

export type IconName = keyof typeof PATHS | (string & {});

export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  const d = PATHS[name] ?? PATHS.folder;
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      style={{ strokeWidth: "var(--s-icon-stroke, 1.5)" }}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {d.map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  );
}

// Цвет раздела — один из шести цветов данных палитры (color: 1–6 в meta.json)
export const sectionColor = (n: number) => `var(--data-${Math.min(6, Math.max(1, n || 1))})`;

// Знак сайта: две скобки кода вокруг точки-ответа
export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={className}>
      <rect width="32" height="32" rx="6" fill="var(--primary)" />
      <path d="M12 10l-6 6 6 6M20 10l6 6-6 6" fill="none" stroke="var(--on-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2.25" fill="var(--on-primary)" />
    </svg>
  );
}

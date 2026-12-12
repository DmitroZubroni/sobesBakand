"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchItem } from "@/lib/materials";
import { Icon } from "./icons";

// Поиск один на сайт (Л4): по заголовку, тегам и краткому ответу. Открывается кнопкой в шапке,
// клавишей «/» или ⌘K. Окно — нативный <dialog>: держит фокус и закрывается по Esc (Д3).

const OPEN_EVENT = "sobes:open-search";
export const openSearch = () => window.dispatchEvent(new Event(OPEN_EVENT));

function rank(items: SearchItem[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return items
    .map((item) => {
      const title = item.title.toLowerCase();
      const tags = item.tags.join(" ").toLowerCase();
      const text = item.text.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (title.includes(w)) score += 10;
        else if (tags.includes(w)) score += 5;
        else if (text.includes(w)) score += 1;
        else return null; // каждое слово запроса должно где-то найтись
      }
      return { item, score };
    })
    .filter((r): r is { item: SearchItem; score: number } => r !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20)
    .map((r) => r.item);
}

export function SearchButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openSearch}
      className={`flex min-h-11 items-center gap-3 rounded-lg border border-border bg-surface-2 px-3 text-left text-muted hover:border-primary ${className}`}
    >
      <Icon name="search" className="size-5" />
      <span className="flex-1">Найти вопрос</span>
      <kbd className="rounded border border-border px-1.5 font-mono text-xs">/</kbd>
    </button>
  );
}

export function SearchDialog({ items }: { items: SearchItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const results = useMemo(() => rank(items, query), [items, query]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    const open = () => {
      if (!dialog.current?.open) dialog.current?.showModal();
      input.current?.select();
    };
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, [contenteditable]");
      if ((e.key === "/" && !typing) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener(OPEN_EVENT, open);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, open);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const go = (item: SearchItem) => {
    dialog.current?.close();
    setQuery("");
    router.push(item.url);
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Поиск по вопросам"
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      className="mx-auto mt-[10vh] w-[calc(100%-2rem)] max-w-2xl rounded-xl border border-border bg-surface p-0 text-text backdrop:bg-black/60"
    >
      <div className="flex items-center gap-3 border-b border-border px-4">
        <Icon name="search" className="size-5 text-muted" />
        <label htmlFor="search-input" className="sr-only">
          Что ищем
        </label>
        <input
          id="search-input"
          ref={input}
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter" && results[active]) {
              go(results[active]);
            }
          }}
          placeholder="HashMap, транзакции, JOIN…"
          className="min-h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <button type="button" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-text" aria-label="Закрыть поиск">
          <Icon name="close" className="size-5" />
        </button>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-2">
        {!query.trim() && <p className="px-3 py-6 text-center text-muted">Ищем по названию вопроса, тегам и краткому ответу. Стрелки — выбор, Enter — открыть.</p>}
        {query.trim() && results.length === 0 && (
          <p className="px-3 py-6 text-center text-muted">
            По запросу «{query.trim()}» ничего нет. Попробуйте другое слово или тег — например, <span className="font-mono">stream</span>.
          </p>
        )}
        <ul role="listbox" aria-label="Результаты">
          {results.map((item, i) => (
            <li key={item.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onClick={() => go(item)}
                onMouseMove={() => setActive(i)}
                className={`flex w-full flex-col items-start gap-1 rounded-lg px-3 py-3 text-left ${i === active ? "bg-primary-soft" : ""}`}
              >
                <span className="font-medium">{item.title}</span>
                <span className="text-sm text-muted">{item.path}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { setStatus, useProgress } from "@/lib/progress";
import { Icon, type IconName } from "./icons";
import { buttonClass } from "./ui";

export type TabId = "full" | "short" | "code";
type Neighbour = { url: string; title: string } | undefined;

const TABS: Record<TabId, { label: string; short: string; icon: IconName }> = {
  full: { label: "Подробный ответ", short: "Подробно", icon: "book" },
  short: { label: "Кратко, как на собесе", short: "Кратко", icon: "message" },
  code: { label: "Код", short: "Код", icon: "code" },
};

/**
 * Ответ на вопрос: три вкладки, отметки и переход к соседним вопросам.
 * HTML вкладок готовится на сервере (подсветка кода — при сборке); здесь только переключение.
 * Выбранная вкладка — в адресе (#short), чтобы ссылка открывала то же самое (Л5).
 */
export function QuestionView({ id, panels, prev, next }: { id: string; panels: Partial<Record<TabId, string>>; prev: Neighbour; next: Neighbour }) {
  const tabs = (Object.keys(TABS) as TabId[]).filter((t) => panels[t]);
  const [tab, setTab] = useState<TabId>(tabs[0] ?? "full");
  const router = useRouter();
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const status = useProgress()[id];

  // Вкладка из адреса — после гидратации, чтобы разметка сервера и клиента совпала
  useEffect(() => {
    const fromHash = location.hash.slice(1) as TabId;
    if (tabs.includes(fromHash)) setTab(fromHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const select = (t: TabId, focus = false) => {
    setTab(t);
    history.replaceState(null, "", t === tabs[0] ? location.pathname : `#${t}`);
    if (focus) tabRefs.current[t]?.focus();
  };

  // Клавиши: 1–3 — вкладки, ← → — соседние вопросы. Не мешаем вводу текста и сочетаниям с ⌘/Ctrl.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest("input, textarea, dialog[open], [role=tablist]")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= tabs.length) select(tabs[n - 1]);
      if (e.key === "ArrowLeft" && prev) router.push(prev.url);
      if (e.key === "ArrowRight" && next) router.push(next.url);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Кнопка «Скопировать» в шапке каждого блока кода
  useEffect(() => {
    const root = panelRef.current;
    if (!root) return;
    const buttons: HTMLButtonElement[] = [];
    root.querySelectorAll<HTMLElement>("figure.code").forEach((fig) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Скопировать";
      btn.className = "ml-auto min-h-11 rounded-lg px-3 font-sans text-sm font-medium text-muted hover:bg-surface-2 hover:text-text";
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(fig.querySelector("code")?.textContent ?? "");
          btn.textContent = "Скопировано";
        } catch {
          btn.textContent = "Не удалось — выделите вручную";
        }
        setTimeout(() => (btn.textContent = "Скопировать"), 2000);
      });
      fig.querySelector("figcaption")?.append(btn);
      buttons.push(btn);
    });
    return () => buttons.forEach((b) => b.remove());
  }, [tab, id]);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = tabs.indexOf(tab);
    if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length], true);
    else if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length], true);
    else if (e.key === "Home") select(tabs[0], true);
    else if (e.key === "End") select(tabs[tabs.length - 1], true);
    else return;
    e.preventDefault();
  };

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {status === "learned" ? (
          <button type="button" onClick={() => setStatus(id, null)} className={buttonClass("secondary", "border-success text-success hover:border-success hover:text-success")}>
            <Icon name="checkCircle" className="size-5" />
            Изучено
            <span className="sr-only">— нажмите, чтобы снять отметку</span>
          </button>
        ) : (
          <button type="button" onClick={() => setStatus(id, "learned")} className={buttonClass("primary")}>
            <Icon name="check" className="size-5" />
            Отметить изученным
          </button>
        )}
        <button
          type="button"
          aria-pressed={status === "repeat"}
          onClick={() => setStatus(id, status === "repeat" ? null : "repeat")}
          className={buttonClass("secondary", status === "repeat" ? "border-warning text-warning hover:border-warning hover:text-warning" : "")}
        >
          <Icon name="repeat" className="size-5" />
          {status === "repeat" ? "На повторении" : "Повторить позже"}
        </button>
      </div>

      {tabs.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-border p-6 text-muted">
          Ответа пока нет. Добавьте в файл вопроса раздел <code className="font-mono">#&nbsp;Полный ответ</code> или <code className="font-mono"># Кратко</code>.
        </p>
      ) : (
        <>
          <div role="tablist" aria-label="Варианты ответа" className="sticky top-16 z-30 -mx-4 mt-10 flex gap-1 overflow-x-auto border-b border-border bg-bg/95 px-4 backdrop-blur md:mx-0 md:px-0">
            {tabs.map((t, i) => (
              <button
                key={t}
                ref={(el) => {
                  tabRefs.current[t] = el;
                }}
                id={`tab-${t}`}
                role="tab"
                type="button"
                aria-selected={tab === t}
                aria-controls={`panel-${t}`}
                tabIndex={tab === t ? 0 : -1}
                onClick={() => select(t)}
                onKeyDown={onTabKey}
                title={`Клавиша ${i + 1}`}
                className={`-mb-px flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 font-medium ${tab === t ? "border-primary text-primary" : "border-transparent text-muted hover:text-text"}`}
              >
                <Icon name={TABS[t].icon} className="size-5" />
                <span className="hidden sm:inline">{TABS[t].label}</span>
                <span className="sm:hidden">{TABS[t].short}</span>
              </button>
            ))}
          </div>
          <div ref={panelRef} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} tabIndex={0} className="pt-8 focus-visible:outline-none">
            <div className="doc" dangerouslySetInnerHTML={{ __html: panels[tab] ?? "" }} />
          </div>
        </>
      )}

      <nav aria-label="Соседние вопросы" className="mt-16 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
        {prev ? (
          <Link href={prev.url} className="group flex min-h-11 flex-col gap-1 rounded-xl border border-border p-4 hover:border-primary">
            <span className="flex items-center gap-1 text-sm text-muted">
              <Icon name="arrowLeft" className="size-4" />
              Предыдущий
            </span>
            <span className="font-medium group-hover:text-primary">{prev.title}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <Link href={next.url} className="group flex min-h-11 flex-col items-end gap-1 rounded-xl border border-border p-4 text-right hover:border-primary">
            <span className="flex items-center gap-1 text-sm text-muted">
              Следующий
              <Icon name="arrowRight" className="size-4" />
            </span>
            <span className="font-medium group-hover:text-primary">{next.title}</span>
          </Link>
        )}
      </nav>
      <p className="mt-6 hidden text-sm text-muted lg:block">
        Клавиши: <kbd className="font-mono">1</kbd>–<kbd className="font-mono">{tabs.length || 3}</kbd> — вкладки, <kbd className="font-mono">←</kbd> <kbd className="font-mono">→</kbd> — соседние вопросы, <kbd className="font-mono">/</kbd> — поиск.
      </p>
    </>
  );
}

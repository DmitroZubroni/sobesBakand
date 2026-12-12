"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { NavSection } from "@/lib/materials";
import { countLearned, useProgress } from "@/lib/progress";
import { Icon, Logo, sectionColor } from "./icons";
import { SearchButton, openSearch } from "./search";

// Оболочка всех страниц: одинаковая шапка и меню везде (К8, У8 — логотип слева ведёт на главную).
// На телефоне частые действия — в нижней панели, в зоне большого пальца (С6).

function useRandomQuestion(nav: NavSection[]) {
  const router = useRouter();
  return () => {
    const ids = nav.flatMap((s) => s.subsections.flatMap((sub) => sub.ids));
    if (ids.length) router.push(`/${ids[Math.floor(Math.random() * ids.length)]}`);
  };
}

function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    setTheme(current === "light" || current === "dark" ? current : matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  }, []);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        document.documentElement.dataset.theme = next;
        localStorage.setItem("sobes.theme", next);
        setTheme(next);
      }}
      aria-label={next === "light" ? "Светлая тема" : "Тёмная тема"}
      title={next === "light" ? "Светлая тема" : "Тёмная тема"}
      className="grid size-11 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-text"
    >
      {/* До гидратации тема неизвестна — значок не показываем, чтобы он не мигал */}
      {theme && <Icon name={next === "light" ? "sun" : "moon"} className="size-5" />}
    </button>
  );
}

export function Header({ nav }: { nav: NavSection[] }) {
  const random = useRandomQuestion(nav);
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 md:px-6">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-3 rounded-lg pr-2">
          <Logo className="size-8" />
          <span className="text-lg font-semibold tracking-tight">Sobes</span>
        </Link>
        {/* На главной поиск — на первом экране, в шапке его не дублируем (К1) */}
        {pathname !== "/" && <SearchButton className="ml-auto hidden w-72 md:flex lg:ml-8" />}
        <div className="ml-auto flex items-center gap-1">
          <button type="button" onClick={random} className="hidden min-h-11 items-center gap-2 rounded-lg px-3 font-medium text-muted hover:bg-surface-2 hover:text-text md:inline-flex">
            <Icon name="shuffle" className="size-5" />
            Случайный вопрос
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

/** Дерево разделов: раздел → подразделы со счётчиком «изучено из». Раскрыт раздел, в котором находимся. */
export function SectionNav({ nav, onNavigate }: { nav: NavSection[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const progress = useProgress();
  const current = pathname.split("/")[1];
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (current) setOpen((o) => ({ ...o, [current]: true }));
  }, [current]);

  if (!nav.length) return <p className="px-3 py-2 text-sm text-muted">Разделов пока нет — добавьте папку в materials/.</p>;

  return (
    <nav aria-label="Разделы">
      <ul className="space-y-1">
        {nav.map((s) => {
          const ids = s.subsections.flatMap((x) => x.ids);
          const isOpen = open[s.slug] ?? false;
          const listId = `nav-${s.slug}`;
          return (
            <li key={s.slug}>
              <div className="flex items-center">
                <Link
                  href={s.url}
                  onClick={onNavigate}
                  aria-current={pathname === s.url ? "page" : undefined}
                  className={`flex min-h-11 flex-1 items-center gap-3 rounded-lg px-3 font-medium hover:bg-surface-2 ${pathname === s.url ? "bg-primary-soft text-primary" : ""}`}
                >
                  <span style={{ color: sectionColor(s.color) }}>
                    <Icon name={s.icon} className="size-5" />
                  </span>
                  <span className="flex-1">{s.title}</span>
                  <span className="font-mono text-xs text-muted">
                    {countLearned(ids, progress)}/{ids.length}
                  </span>
                </Link>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={listId}
                  aria-label={`${isOpen ? "Свернуть" : "Развернуть"}: ${s.title}`}
                  onClick={() => setOpen((o) => ({ ...o, [s.slug]: !isOpen }))}
                  className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-text"
                >
                  <Icon name="chevron" className={`size-4 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                </button>
              </div>
              <ul id={listId} hidden={!isOpen} className="mt-1 mb-2 ml-5 space-y-1 border-l border-border pl-2">
                {s.subsections.map((sub) => {
                  const active = pathname === sub.url || pathname.startsWith(`${sub.url}/`);
                  return (
                    <li key={sub.slug}>
                      <Link
                        href={sub.url}
                        onClick={onNavigate}
                        aria-current={pathname === sub.url ? "page" : undefined}
                        className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm ${active ? "bg-primary-soft font-medium text-primary" : "text-muted hover:bg-surface-2 hover:text-text"}`}
                      >
                        <span className="flex-1">{sub.title}</span>
                        <span className="font-mono text-xs">
                          {countLearned(sub.ids, progress)}/{sub.ids.length}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function MobileTabs({ nav }: { nav: NavSection[] }) {
  const pathname = usePathname();
  const random = useRandomQuestion(nav);
  const menu = useRef<HTMLDialogElement>(null);
  const tab = "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium";

  return (
    <>
      <nav aria-label="Быстрые переходы" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <ul className="flex">
          <li className="flex flex-1">
            <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={`${tab} ${pathname === "/" ? "text-primary" : "text-muted"}`}>
              <Icon name="home" className="size-6" />
              Главная
            </Link>
          </li>
          <li className="flex flex-1">
            <button type="button" onClick={() => menu.current?.showModal()} className={`${tab} text-muted`}>
              <Icon name="menu" className="size-6" />
              Разделы
            </button>
          </li>
          <li className="flex flex-1">
            <button type="button" onClick={openSearch} className={`${tab} text-muted`}>
              <Icon name="search" className="size-6" />
              Поиск
            </button>
          </li>
          <li className="flex flex-1">
            <button type="button" onClick={random} className={`${tab} text-muted`}>
              <Icon name="shuffle" className="size-6" />
              Случайный
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        ref={menu}
        aria-labelledby="menu-title"
        onClick={(e) => e.target === menu.current && menu.current?.close()}
        className="mt-auto mb-0 max-h-[85dvh] w-full max-w-none rounded-t-xl border-t border-border bg-surface p-0 text-text backdrop:bg-black/60"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-2">
          <h2 id="menu-title" className="font-semibold">
            Разделы
          </h2>
          <button type="button" onClick={() => menu.current?.close()} className="min-h-11 rounded-lg px-3 text-muted hover:bg-surface-2">
            Закрыть
          </button>
        </div>
        <div className="p-2 pb-8">
          <SectionNav nav={nav} onNavigate={() => menu.current?.close()} />
        </div>
      </dialog>
    </>
  );
}

export function Shell({ nav, children }: { nav: NavSection[]; children: ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-on-primary">
        К содержанию
      </a>
      <Header nav={nav} />
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="hidden w-72 shrink-0 lg:block">
          <div className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-r border-border px-3 py-6">
            <SectionNav nav={nav} />
          </div>
        </aside>
        <main id="main" className="min-w-0 flex-1 px-4 pt-6 pb-28 md:px-8 lg:pt-10 lg:pb-16">
          {children}
        </main>
      </div>
      <MobileTabs nav={nav} />
    </>
  );
}

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "./icons";

// Базовые детали интерфейса по своду правил: К1 (одна главная кнопка), Ц2 (основной цвет —
// только у главной), Д1 (область нажатия ≥ 44 px), Ц6 (смысл не только цветом — значок + текст).

type Variant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-base font-medium " +
  "transition-colors duration-[var(--s-duration)] ease-[var(--s-ease)] disabled:cursor-not-allowed disabled:opacity-60";
const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "border border-border bg-surface text-text hover:border-primary hover:text-primary",
  ghost: "text-muted hover:bg-surface-2 hover:text-text",
};

export const buttonClass = (variant: Variant = "secondary", className = "") => `${base} ${variants[variant]} ${className}`;

export function ButtonLink({ variant, className, ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}

export function ProgressBar({ done, total, color = "var(--success)", label }: { done: number; total: number; color?: string; label: string }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="h-1.5 overflow-hidden rounded-full bg-surface-2">
      <div className="h-full rounded-full transition-[width] duration-300" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

const LEVELS = {
  junior: { label: "Junior", className: "bg-success-soft text-success" },
  middle: { label: "Middle", className: "bg-primary-soft text-primary" },
  senior: { label: "Senior", className: "bg-warning-soft text-warning" },
} as const;

export function LevelBadge({ level }: { level?: keyof typeof LEVELS }) {
  if (!level) return null;
  const l = LEVELS[level];
  return <span className={`inline-flex items-center rounded-[var(--s-radius-pill)] px-2 py-0.5 font-mono text-xs font-medium ${l.className}`}>{l.label}</span>;
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-[var(--s-radius-pill)] border border-border px-2 py-0.5 font-mono text-xs text-muted">#{children}</span>;
}

export function Breadcrumbs({ items }: { items: { title: string; href?: string }[] }) {
  return (
    <nav aria-label="Путь" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-1 text-muted">
        <li>
          <Link href="/" className="inline-flex min-h-11 min-w-11 items-center hover:text-primary hover:underline">
            Главная
          </Link>
        </li>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-x-1">
            <Icon name="chevron" className="size-4 opacity-60" />
            {it.href ? (
              <Link href={it.href} className="inline-flex min-h-11 min-w-11 items-center hover:text-primary hover:underline">
                {it.title}
              </Link>
            ) : (
              <span aria-current="page" className="text-text">
                {it.title}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function EmptyState({ icon = "folder", title, children, action }: { icon?: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-4 py-12 text-center">
      <span aria-hidden className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary">
        <Icon name={icon} className="size-7" />
      </span>
      <h2 className="mt-4 text-lg">{title}</h2>
      {children && <div className="mt-2 max-w-[48ch] text-muted">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

"use client";

import Link from "next/link";
import { countLearned, useProgress } from "@/lib/progress";
import { questionsWord } from "@/lib/plural";
import { Icon } from "./icons";
import { ProgressBar, buttonClass } from "./ui";

// Всё, что зависит от отметок «Изучено / Повторить». Отметки живут в localStorage, поэтому
// эти части рисуются в браузере; сервер отдаёт их с нулевым прогрессом.

/** Первый экран главной: ключевая цифра крупно (П6) и одна главная кнопка — продолжить (К1). */
export function Overview({ order }: { order: { id: string; url: string; title: string }[] }) {
  const progress = useProgress();
  const total = order.length;
  const learned = countLearned(order.map((q) => q.id), progress);
  const repeat = order.filter((q) => progress[q.id] === "repeat").length;
  const next = order.find((q) => !progress[q.id]) ?? order.find((q) => progress[q.id] === "repeat");
  const pct = total ? Math.round((learned / total) * 100) : 0;

  return (
    <div className="rounded-xl border border-border bg-surface p-6 md:p-8">
      <p className="text-sm text-muted">Изучено</p>
      <p className="mt-1 flex items-baseline gap-3 font-mono">
        <span className="text-6xl font-semibold tracking-tight lg:text-7xl">{pct}%</span>
        <span className="text-lg text-muted">
          {learned} из {total}
        </span>
      </p>
      <div className="mt-4">
        <ProgressBar done={learned} total={total} label="Изучено вопросов" />
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-6">
        <div>
          <dt className="text-sm text-muted">Осталось</dt>
          <dd className="mt-1 font-mono text-2xl">{total - learned - repeat}</dd>
        </div>
        <div>
          <dt className="flex items-center gap-1 text-sm text-muted">
            <Icon name="repeat" className="size-4 text-warning" />
            На повторение
          </dt>
          <dd className="mt-1 font-mono text-2xl">{repeat}</dd>
        </div>
      </dl>
      {next ? (
        <div className="mt-6">
          <Link href={next.url} className={buttonClass("primary", "w-full")}>
            <Icon name="play" className="size-5" />
            {learned || repeat ? "Продолжить" : "Начать"}
          </Link>
          <p className="mt-3 line-clamp-2 text-base text-muted">Следующий: {next.title}</p>
        </div>
      ) : (
        total > 0 && (
          <p className="mt-6 flex items-center gap-2 font-medium text-success">
            <Icon name="checkCircle" className="size-5" />
            Все вопросы изучены
          </p>
        )
      )}
    </div>
  );
}

/** «3 из 8» и полоска — для карточек разделов и подразделов. */
export function CardProgress({ ids, color }: { ids: string[]; color?: string }) {
  const progress = useProgress();
  const done = countLearned(ids, progress);
  return (
    <div className="mt-auto pt-4">
      <div className="mb-2 flex items-center justify-between text-sm text-muted">
        <span>{questionsWord(ids.length)}</span>
        <span className="font-mono">
          {done}/{ids.length}
        </span>
      </div>
      <ProgressBar done={done} total={ids.length} color={color} label="Изучено вопросов" />
    </div>
  );
}

/** Значок статуса в списке вопросов: смысл передаёт и форма значка, и подпись для дикторов (Ц6). */
export function StatusMark({ id }: { id: string }) {
  const status = useProgress()[id];
  if (status === "learned")
    return (
      <span className="text-success" title="Изучено">
        <Icon name="checkCircle" className="size-6" />
        <span className="sr-only">Изучено</span>
      </span>
    );
  if (status === "repeat")
    return (
      <span className="text-warning" title="На повторение">
        <Icon name="repeat" className="size-6" />
        <span className="sr-only">На повторение</span>
      </span>
    );
  return (
    <span className="text-field" title="Не изучено">
      <Icon name="circle" className="size-6" />
      <span className="sr-only">Не изучено</span>
    </span>
  );
}

/** Список «На повторение» на главной — показывается, только когда такие вопросы есть. */
export function RepeatList({ items }: { items: { id: string; url: string; title: string; path: string }[] }) {
  const progress = useProgress();
  const list = items.filter((q) => progress[q.id] === "repeat");
  if (!list.length) return null;
  return (
    <section aria-labelledby="repeat-title" className="mt-16">
      <h2 id="repeat-title" className="flex items-center gap-2 text-2xl">
        <Icon name="repeat" className="size-6 text-warning" />
        На повторение
      </h2>
      <ul className="mt-6 divide-y divide-border rounded-xl border border-border bg-surface">
        {list.map((q) => (
          <li key={q.id}>
            <Link href={q.url} className="flex min-h-14 items-center gap-4 px-4 py-3 hover:bg-surface-2 md:px-6">
              <span className="flex-1">
                <span className="block font-medium">{q.title}</span>
                <span className="text-sm text-muted">{q.path}</span>
              </span>
              <Icon name="arrowRight" className="size-5 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

import Link from "next/link";
import { Icon, sectionColor } from "@/components/icons";
import { Overview, CardProgress, RepeatList } from "@/components/progress-widgets";
import { SearchButton } from "@/components/search";
import { EmptyState } from "@/components/ui";
import { getAllQuestions, getSections } from "@/lib/materials";
import { plural, questionsWord } from "@/lib/plural";

export default function Home() {
  const sections = getSections();
  const questions = getAllQuestions();

  if (!sections.length)
    return (
      <EmptyState title="Материалов пока нет">
        Подключите репозиторий материалов: <code className="font-mono">git submodule update --init</code>. Или создайте папку раздела в{" "}
        <code className="font-mono">materials/</code> — формат описан в materials/README.md.
      </EmptyState>
    );

  const order = questions.map((q) => ({ id: q.id, url: q.url, title: q.title }));
  const titles = new Map(sections.flatMap((s) => s.subsections.map((sub) => [sub.url, `${s.title} · ${sub.title}`])));

  return (
    <>
      <section className="grid-bg -mx-4 -mt-6 grid gap-8 border-b border-border px-4 py-10 md:-mx-8 md:px-8 lg:-mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-center lg:py-16">
        <div>
          <h1 className="max-w-[18ch] text-4xl leading-tight lg:text-5xl">Подготовка к собеседованиям</h1>
          <p className="mt-4 max-w-[52ch] text-lg text-muted">
            {questionsWord(questions.length)} в {sections.length} {plural(sections.length, ["разделе", "разделах", "разделах"])}. У каждого — подробный разбор, короткий ответ для собеседования и код.
          </p>
          <SearchButton className="mt-8 w-full max-w-md" />
        </div>
        <Overview order={order} />
      </section>

      <section aria-labelledby="sections-title" className="mt-12">
        <h2 id="sections-title" className="text-2xl">
          Разделы
        </h2>
        <ul className="mt-6 grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {sections.map((s) => {
            const ids = s.subsections.flatMap((sub) => sub.questions.map((q) => q.id));
            const color = sectionColor(s.color);
            return (
              <li key={s.slug} className="flex flex-col rounded-xl border border-border bg-surface p-6 hover:border-[var(--c)]" style={{ ["--c" as string]: color }}>
                <div className="flex items-start gap-4">
                  <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-lg" style={{ color, background: `color-mix(in oklab, ${color} 16%, transparent)` }}>
                    <Icon name={s.icon} className="size-7" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="-mt-2 text-xl leading-snug">
                      <Link href={s.url} className="inline-flex min-h-11 items-center hover:text-primary hover:underline">
                        {s.title}
                      </Link>
                    </h3>
                    {s.description && <p className="mt-1 text-muted">{s.description}</p>}
                  </div>
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {s.subsections.map((sub) => (
                    <li key={sub.slug}>
                      <Link href={sub.url} className="inline-flex min-h-11 items-center rounded-[var(--s-radius-pill)] border border-border px-3 text-sm hover:border-primary hover:text-primary">
                        {sub.title}
                      </Link>
                    </li>
                  ))}
                </ul>
                <CardProgress ids={ids} color={color} />
              </li>
            );
          })}
        </ul>
      </section>

      <RepeatList items={questions.map((q) => ({ id: q.id, url: q.url, title: q.title, path: titles.get(`/${q.section}/${q.sub}`) ?? "" }))} />
    </>
  );
}

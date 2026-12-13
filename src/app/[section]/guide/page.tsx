import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { Breadcrumbs, ButtonLink } from "@/components/ui";
import { renderWithToc, type TocItem } from "@/lib/markdown";
import { findSection, getSections } from "@/lib/materials";
import { plural } from "@/lib/plural";

type Props = { params: Promise<{ section: string }> };

// Статический сегмент guide важнее динамического [sub], поэтому подраздел с таким именем недоступен
export const generateStaticParams = () => getSections().filter((s) => s.guide).map((s) => ({ section: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = findSection((await params).section);
  return { title: s?.guide ? `${s.guide.title} · ${s.title}` : undefined };
}

function Toc({ items }: { items: TocItem[] }) {
  return (
    <ol className="space-y-1">
      {items.map((it, i) => (
        <li key={it.id}>
          <a href={`#${it.id}`} className="flex min-h-11 items-center gap-3 rounded-lg px-2 text-muted hover:bg-surface-2 hover:text-text">
            <span className="w-6 shrink-0 font-mono text-sm">{i + 1}</span>
            <span>{it.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

export default async function GuidePage({ params }: Props) {
  const s = findSection((await params).section);
  if (!s?.guide) notFound();
  const { html, toc } = renderWithToc(s.guide.body);

  return (
    <>
      <Breadcrumbs items={[{ title: s.title, href: s.url }, { title: s.guide.title }]} />
      <header className="mt-6 max-w-[72ch]">
        <p className="flex items-center gap-2 font-mono text-sm text-muted">
          <Icon name="book" className="size-4" />
          Обзор раздела · {s.guide.minutes} {plural(s.guide.minutes, ["минута", "минуты", "минут"])} чтения
        </p>
        <h1 className="mt-2 text-3xl leading-tight lg:text-4xl">{s.guide.title}</h1>
        {s.guide.description && <p className="mt-3 text-lg text-muted">{s.guide.description}</p>}
      </header>

      <div className="mt-8 xl:grid xl:grid-cols-[minmax(0,1fr)_16rem] xl:gap-12">
        <div className="min-w-0">
          {toc.length > 0 && (
            <details className="mb-8 rounded-xl border border-border bg-surface xl:hidden">
              <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-4 font-medium">
                <Icon name="list" className="size-5 text-muted" />
                Содержание
              </summary>
              <nav aria-label="Содержание" className="px-2 pb-3">
                <Toc items={toc} />
              </nav>
            </details>
          )}
          <article className="doc" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="mt-12 flex flex-wrap gap-4 border-t border-border pt-8">
            <ButtonLink href={s.url} variant="primary">
              К вопросам раздела
              <Icon name="arrowRight" className="size-5" />
            </ButtonLink>
          </div>
        </div>

        {toc.length > 0 && (
          <aside className="hidden xl:block">
            <nav aria-label="Содержание" className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto">
              <p className="px-2 pb-2 text-sm font-medium text-muted">Содержание</p>
              <Toc items={toc} />
            </nav>
          </aside>
        )}
      </div>
    </>
  );
}

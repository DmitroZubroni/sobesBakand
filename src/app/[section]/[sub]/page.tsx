import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardProgress, StatusMark } from "@/components/progress-widgets";
import { Breadcrumbs, EmptyState, LevelBadge } from "@/components/ui";
import { Icon, sectionColor } from "@/components/icons";
import { findSection, findSub, getSections } from "@/lib/materials";

type Props = { params: Promise<{ section: string; sub: string }> };

export const generateStaticParams = () => getSections().flatMap((s) => s.subsections.map((sub) => ({ section: s.slug, sub: sub.slug })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, sub } = await params;
  return { title: findSub(section, sub)?.title };
}

export default async function SubPage({ params }: Props) {
  const { section, sub: subSlug } = await params;
  const s = findSection(section);
  const sub = findSub(section, subSlug);
  if (!s || !sub) notFound();

  return (
    <>
      <Breadcrumbs items={[{ title: s.title, href: s.url }, { title: sub.title }]} />
      <header className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
        <div>
          <h1 className="text-3xl leading-tight lg:text-4xl">{sub.title}</h1>
          {sub.description && <p className="mt-2 max-w-[60ch] text-lg text-muted">{sub.description}</p>}
        </div>
        {sub.questions.length > 0 && <CardProgress ids={sub.questions.map((q) => q.id)} color={sectionColor(s.color)} />}
      </header>

      {sub.questions.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon="list" title="Вопросов пока нет">
            Положите в папку подраздела файл <code className="font-mono">01-вопрос.md</code> — шаблон лежит в materials/TEMPLATE.md.
          </EmptyState>
        </div>
      ) : (
        <ol className="mt-10 divide-y divide-border rounded-xl border border-border bg-surface">
          {sub.questions.map((q, i) => (
            <li key={q.id}>
              <Link href={q.url} className="flex min-h-16 items-center gap-4 px-4 py-4 hover:bg-surface-2 md:px-6">
                <span className="w-6 shrink-0 text-right font-mono text-sm text-muted">{i + 1}</span>
                <StatusMark id={q.id} />
                <span className="min-w-0 flex-1 font-medium">{q.title}</span>
                <span className="hidden items-center gap-2 sm:flex">
                  {q.code && (
                    <span className="text-muted" title="Есть пример кода">
                      <Icon name="code" className="size-5" />
                      <span className="sr-only">Есть пример кода</span>
                    </span>
                  )}
                  <LevelBadge level={q.level} />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

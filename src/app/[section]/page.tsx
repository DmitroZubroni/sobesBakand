import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, sectionColor } from "@/components/icons";
import { CardProgress } from "@/components/progress-widgets";
import { Breadcrumbs, EmptyState } from "@/components/ui";
import { findSection, getSections } from "@/lib/materials";

type Props = { params: Promise<{ section: string }> };

export const generateStaticParams = () => getSections().map((s) => ({ section: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = findSection((await params).section);
  return { title: s?.title };
}

export default async function SectionPage({ params }: Props) {
  const s = findSection((await params).section);
  if (!s) notFound();
  const color = sectionColor(s.color);

  return (
    <>
      <Breadcrumbs items={[{ title: s.title }]} />
      <header className="mt-6 flex items-start gap-4">
        <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-lg" style={{ color, background: `color-mix(in oklab, ${color} 16%, transparent)` }}>
          <Icon name={s.icon} className="size-8" />
        </span>
        <div>
          <h1 className="text-3xl leading-tight lg:text-4xl">{s.title}</h1>
          {s.description && <p className="mt-2 max-w-[60ch] text-lg text-muted">{s.description}</p>}
        </div>
      </header>

      {s.subsections.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="Подразделов пока нет">Создайте папку подраздела внутри раздела в materials/ и положите в неё первый вопрос.</EmptyState>
        </div>
      ) : (
        <ul className="mt-10 grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {s.subsections.map((sub) => (
            <li key={sub.slug}>
              <Link href={sub.url} className="flex h-full min-h-40 flex-col rounded-xl border border-border bg-surface p-6 hover:border-primary">
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xl font-semibold">{sub.title}</span>
                  <Icon name="arrowRight" className="size-5 text-muted" />
                </span>
                {sub.description && <span className="mt-2 text-muted">{sub.description}</span>}
                <CardProgress ids={sub.questions.map((q) => q.id)} color={color} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuestionView } from "@/components/question-view";
import { Breadcrumbs, LevelBadge, Tag } from "@/components/ui";
import { renderMarkdown } from "@/lib/markdown";
import { findSection, findSub, getSections } from "@/lib/materials";

type Props = { params: Promise<{ section: string; sub: string; question: string }> };

export const generateStaticParams = () =>
  getSections().flatMap((s) => s.subsections.flatMap((sub) => sub.questions.map((q) => ({ section: s.slug, sub: sub.slug, question: q.slug }))));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section, sub, question } = await params;
  return { title: findSub(section, sub)?.questions.find((q) => q.slug === question)?.title };
}

export default async function QuestionPage({ params }: Props) {
  const { section, sub: subSlug, question } = await params;
  const s = findSection(section);
  const sub = findSub(section, subSlug);
  const index = sub?.questions.findIndex((q) => q.slug === question) ?? -1;
  if (!s || !sub || index < 0) notFound();

  const q = sub.questions[index];
  const neighbour = (i: number) => {
    const n = sub.questions[i];
    return n && { url: n.url, title: n.title };
  };

  return (
    <article className="max-w-[920px]">
      <Breadcrumbs items={[{ title: s.title, href: s.url }, { title: sub.title, href: sub.url }]} />
      <p className="mt-6 font-mono text-sm text-muted">
        Вопрос {index + 1} из {sub.questions.length}
      </p>
      <h1 className="mt-2 text-3xl leading-tight lg:text-4xl">{q.title}</h1>
      {(q.level || q.tags.length > 0) && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <LevelBadge level={q.level} />
          {q.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      )}
      <QuestionView
        id={q.id}
        panels={{
          full: q.full ? renderMarkdown(q.full) : undefined,
          short: q.short ? renderMarkdown(q.short) : undefined,
          code: q.code ? renderMarkdown(q.code) : undefined,
        }}
        prev={neighbour(index - 1)}
        next={neighbour(index + 1)}
      />
    </article>
  );
}

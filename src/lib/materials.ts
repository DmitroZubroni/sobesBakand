import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { typograph } from "./typograph";

/**
 * Чтение материалов с диска. Материалы лежат в отдельном репозитории (git submodule `materials/`),
 * код сайта их только читает: вопрос добавляется файлом, без правки кода.
 *
 * Структура: materials/<NN-раздел>/<NN-подраздел>/<NN-вопрос>.md
 * Префикс NN- задаёт порядок и в адрес не попадает. Подробности формата — materials/README.md.
 */

export type Meta = { title?: string; icon?: string; color?: number; description?: string };

export type Question = {
  id: string; // section/sub/question — ключ прогресса в localStorage, менять нельзя
  slug: string;
  url: string;
  title: string;
  tags: string[];
  level?: "junior" | "middle" | "senior";
  full: string;
  short: string;
  code: string;
  section: string;
  sub: string;
};

export type Subsection = { slug: string; url: string; title: string; description?: string; questions: Question[] };

/** Обзор раздела — связный текст из GUIDE.md в папке раздела. */
export type Guide = { url: string; title: string; description?: string; body: string; minutes: number };

export type Section = {
  slug: string;
  url: string;
  title: string;
  icon: string;
  color: number;
  description?: string;
  guide?: Guide;
  subsections: Subsection[];
};

// Адрес обзора — /<раздел>/guide; подраздел с именем guide страница обзора бы перекрыла
export const GUIDE_SLUG = "guide";
const GUIDE_FILE = "GUIDE.md";

function readGuide(secPath: string, secUrl: string): Guide | undefined {
  const file = path.join(secPath, GUIDE_FILE);
  if (!fs.existsSync(file)) return undefined;
  const { data, body } = parseFrontmatter(fs.readFileSync(file, "utf8"));
  // Время чтения по словам без кода: блоки кода пролистывают, а не читают
  const words = body.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return {
    url: `${secUrl}/${GUIDE_SLUG}`,
    title: typograph(typeof data.title === "string" ? data.title : "Обзор раздела"),
    description: typeof data.description === "string" ? typograph(data.description) : undefined,
    body: body.trim(),
    minutes: Math.max(1, Math.round(words / 180)),
  };
}

const ROOT = path.join(process.cwd(), "materials");

const stripPrefix = (s: string) => s.replace(/^\d+[-_]/, "");
const humanize = (s: string) => {
  const t = stripPrefix(s).replace(/[-_]/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

// Папки, которые относятся к репозиторию материалов, а не к содержанию
const isContentDir = (e: fs.Dirent) => e.isDirectory() && !e.name.startsWith(".") && !e.name.startsWith("_");

function readMeta(dir: string): Meta {
  const file = path.join(dir, "meta.json");
  if (!fs.existsSync(file)) return {};
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    // Битый meta.json не должен ронять весь сайт: показываем раздел с названием из имени папки
    console.warn(`materials: не удалось прочитать ${file}: ${(e as Error).message}`);
    return {};
  }
}

function parseFrontmatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {} as Record<string, string | string[]>, body: raw };
  const data: Record<string, string | string[]> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    const value = line.slice(i + 1).replace(/\s+#.*$/, "").trim();
    data[key] =
      value.startsWith("[") && value.endsWith("]")
        ? value
            .slice(1, -1)
            .split(",")
            .map((v) => v.trim().replace(/^["']|["']$/g, ""))
            .filter(Boolean)
        : value.replace(/^["']|["']$/g, "");
  }
  return { data, body: raw.slice(m[0].length) };
}

// Вкладки задаются заголовками первого уровня; заголовки внутри блоков кода не считаются
const TABS: Record<string, "full" | "short" | "code"> = {
  "полный ответ": "full",
  подробно: "full",
  кратко: "short",
  "краткий ответ": "short",
  код: "code",
};

function splitTabs(body: string) {
  const buf = { full: [] as string[], short: [] as string[], code: [] as string[] };
  let current: keyof typeof buf | null = null;
  let fence = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fence = !fence;
    const h = !fence && line.match(/^#\s+(.+?)\s*$/);
    if (h && TABS[h[1].toLowerCase()]) {
      current = TABS[h[1].toLowerCase()];
      continue;
    }
    if (current) buf[current].push(line);
  }
  return { full: buf.full.join("\n").trim(), short: buf.short.join("\n").trim(), code: buf.code.join("\n").trim() };
}

const LEVELS = new Set(["junior", "middle", "senior"]);

function load(): Section[] {
  if (!fs.existsSync(ROOT)) return [];
  const sorted = (dir: string) => fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));

  return sorted(ROOT)
    .filter(isContentDir)
    .map((secDir, i) => {
      const secPath = path.join(ROOT, secDir.name);
      const meta = readMeta(secPath);
      const slug = stripPrefix(secDir.name);
      return {
        slug,
        url: `/${slug}`,
        title: typograph(meta.title ?? humanize(secDir.name)),
        icon: meta.icon ?? "folder",
        color: meta.color ?? (i % 6) + 1,
        description: meta.description && typograph(meta.description),
        guide: readGuide(secPath, `/${slug}`),
        subsections: sorted(secPath)
          .filter(isContentDir)
          .map((subDir) => {
            const subPath = path.join(secPath, subDir.name);
            const subMeta = readMeta(subPath);
            const subSlug = stripPrefix(subDir.name);
            return {
              slug: subSlug,
              url: `/${slug}/${subSlug}`,
              title: typograph(subMeta.title ?? humanize(subDir.name)),
              description: subMeta.description && typograph(subMeta.description),
              questions: sorted(subPath)
                .filter((f) => f.isFile() && f.name.endsWith(".md"))
                .map((f) => {
                  const { data, body } = parseFrontmatter(fs.readFileSync(path.join(subPath, f.name), "utf8"));
                  const qSlug = stripPrefix(f.name.replace(/\.md$/, ""));
                  const level = typeof data.level === "string" && LEVELS.has(data.level) ? (data.level as Question["level"]) : undefined;
                  return {
                    id: `${slug}/${subSlug}/${qSlug}`,
                    slug: qSlug,
                    url: `/${slug}/${subSlug}/${qSlug}`,
                    title: typograph(typeof data.title === "string" ? data.title : humanize(qSlug)),
                    tags: Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : [],
                    level,
                    ...splitTabs(body),
                    section: slug,
                    sub: subSlug,
                  };
                }),
            };
          }),
      };
    });
}

// В разработке читаем заново на каждый запрос, чтобы правки материалов были видны сразу
export const getSections = cache((): Section[] => load());

export const getAllQuestions = () => getSections().flatMap((s) => s.subsections.flatMap((sub) => sub.questions));

export const findSection = (slug: string) => getSections().find((s) => s.slug === slug);

export const findSub = (section: string, sub: string) => findSection(section)?.subsections.find((s) => s.slug === sub);

/** Краткие данные для клиентских компонентов (меню, поиск, прогресс) — без текстов ответов. */
export type NavSection = Pick<Section, "slug" | "url" | "title" | "icon" | "color"> & {
  subsections: (Pick<Subsection, "slug" | "url" | "title"> & { ids: string[] })[];
};

export const getNav = (): NavSection[] =>
  getSections().map(({ slug, url, title, icon, color, subsections }) => ({
    slug,
    url,
    title,
    icon,
    color,
    subsections: subsections.map((s) => ({ slug: s.slug, url: s.url, title: s.title, ids: s.questions.map((q) => q.id) })),
  }));

export type SearchItem = { id: string; url: string; title: string; path: string; tags: string[]; text: string };

/** Индекс поиска: заголовок, теги и краткий ответ без разметки. Полный ответ не включаем — он раздувает страницу. */
export const getSearchIndex = (): SearchItem[] =>
  getSections().flatMap((s) =>
    s.subsections.flatMap((sub) =>
      sub.questions.map((q) => ({
        id: q.id,
        url: q.url,
        title: q.title,
        path: `${s.title} · ${sub.title}`,
        tags: q.tags,
        text: q.short.replace(/[`*_#>|]/g, " ").replace(/\s+/g, " ").slice(0, 600),
      })),
    ),
  );

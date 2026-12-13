import "server-only";
import hljs from "highlight.js/lib/common";
import { Marked, type Tokens } from "marked";

/**
 * Markdown → HTML на сервере: подсветка кода выполняется при сборке, в браузер highlight.js не едет.
 * Материалы пишет сам владелец сайта, поэтому сырой HTML в них разрешён; всё, что подставляем мы
 * (имя файла блока кода), экранируем.
 */

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const LANG_NAMES: Record<string, string> = {
  java: "Java",
  kotlin: "Kotlin",
  sql: "SQL",
  bash: "Bash",
  sh: "Shell",
  yaml: "YAML",
  json: "JSON",
  xml: "XML",
  ts: "TypeScript",
  typescript: "TypeScript",
  js: "JavaScript",
  javascript: "JavaScript",
  python: "Python",
  go: "Go",
  http: "HTTP",
  properties: "Properties",
};

const marked = new Marked({ gfm: true });

marked.use({
  renderer: {
    // ```java title="Main.java" → шапка с именем файла, кнопка «Скопировать» добавляется на клиенте
    code({ text, lang }: Tokens.Code) {
      const [raw = "", ...rest] = (lang ?? "").trim().split(/\s+/);
      const language = hljs.getLanguage(raw) ? raw : "plaintext";
      const title = rest.join(" ").match(/title=["']?([^"']+)["']?/)?.[1];
      const label = title ?? LANG_NAMES[raw] ?? (raw || "Текст");
      const html = hljs.highlight(text, { language, ignoreIllegals: true }).value;
      return (
        `<figure class="code"><figcaption><span class="code-name">${escape(label)}</span>` +
        (title && LANG_NAMES[raw] ? `<span class="code-lang">${LANG_NAMES[raw]}</span>` : "") +
        `</figcaption><pre tabindex="0"><code class="hljs language-${language}">${html}</code></pre></figure>`
      );
    },
    // Якорь есть только у заголовков, размеченных в renderWithToc; в ответах на вопросы его нет
    heading(token: Tokens.Heading & { anchor?: string }) {
      const inner = this.parser.parseInline(token.tokens);
      const id = token.anchor ? ` id="${escape(token.anchor)}"` : "";
      return `<h${token.depth}${id}>${inner}</h${token.depth}>`;
    },
    // Широкая таблица прокручивается внутри себя, страница — нет (С5)
    table(token: Tokens.Table) {
      const cell = (c: Tokens.TableCell) => this.parser.parseInline(c.tokens);
      const head = token.header.map((c) => `<th>${cell(c)}</th>`).join("");
      const rows = token.rows.map((r) => `<tr>${r.map((c) => `<td>${cell(c)}</td>`).join("")}</tr>`).join("");
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
  },
});

export const renderMarkdown = (source: string) => marked.parse(source, { async: false }) as string;

export type TocItem = { id: string; title: string };

// Кириллица в якоре допустима: браузеры показывают её в адресной строке как есть
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>|[`*_]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");

/**
 * Длинный текст с оглавлением: заголовки второго уровня получают якоря, из них же собирается
 * оглавление. Якорь вешаем на токен до рендера, чтобы оглавление и id в HTML не разошлись.
 */
export function renderWithToc(source: string): { html: string; toc: TocItem[] } {
  const tokens = marked.lexer(source);
  const toc: TocItem[] = [];
  const used = new Map<string, number>();
  for (const t of tokens) {
    if (t.type !== "heading" || t.depth !== 2) continue;
    const base = slugify(t.text) || "section";
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    const id = n ? `${base}-${n + 1}` : base;
    (t as Tokens.Heading & { anchor?: string }).anchor = id;
    toc.push({ id, title: t.text.replace(/[`*_]/g, "") });
  }
  return { html: marked.parser(tokens), toc };
}

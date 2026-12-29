import type { ReactNode } from "react";

/**
 * The IBC companions' markdown-subset renderer (Site-Tree Migration
 * build pass, Oct 21, 2026). The staged companion texts use a small,
 * fixed subset of markdown — ### subsections, paragraphs, pipe
 * tables, "-" bullets, numbered lists, "---" rules, and **bold** /
 * *italic* / `code` inline — and this renderer covers exactly that
 * subset, at render time, into React nodes (text is never injected
 * as HTML). Anything outside the subset renders as plain paragraph
 * text, so an unexpected construct degrades to readable copy instead
 * of leaking markup.
 */

function renderInline(text: string, keyBase: string): ReactNode[] {
  // Bold first, then italic, then code — the companions nest italic
  // inside bold-free spans only, and code spans are pinpoint paths.
  const out: ReactNode[] = [];
  const boldParts = text.split(/\*\*([^*]+)\*\*/g);
  boldParts.forEach((part, i) => {
    if (i % 2 === 1) {
      out.push(<b key={`${keyBase}-b${i}`}>{renderInlineInner(part, `${keyBase}-b${i}`)}</b>);
    } else if (part) {
      out.push(...renderInlineInner(part, `${keyBase}-t${i}`));
    }
  });
  return out;
}

function renderInlineInner(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const parts = text.split(/(\*[^*]+\*|`[^`]+`)/g);
  parts.forEach((part, i) => {
    if (!part) return;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      out.push(<em key={`${keyBase}-i${i}`}>{part.slice(1, -1)}</em>);
    } else if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      out.push(<code key={`${keyBase}-c${i}`}>{part.slice(1, -1)}</code>);
    } else {
      out.push(<span key={`${keyBase}-s${i}`}>{part}</span>);
    }
  });
  return out;
}

type Block =
  | { kind: "h3"; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: string[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "hr" };

function parseBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { kind: "ul" | "ol"; items: string[] } | null = null;
  let table: string[][] | null = null;

  const flushPara = () => {
    if (para.length) {
      blocks.push({ kind: "p", text: para.join(" ") });
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      blocks.push({ kind: list.kind, items: list.items });
      list = null;
    }
  };
  const flushTable = () => {
    if (table && table.length) {
      const [head, ...rest] = table;
      const rows = rest.filter((r) => !r.every((c) => /^:?-{2,}:?$/.test(c.trim())));
      blocks.push({ kind: "table", head: head ?? [], rows });
      table = null;
    }
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushTable();
  };

  for (const rawLine of markdown.split("\n")) {
    const line = rawLine.trimEnd();
    if (line.startsWith("### ")) {
      flushAll();
      blocks.push({ kind: "h3", text: line.slice(4).trim() });
    } else if (/^\|.*\|$/.test(line.trim())) {
      flushPara();
      flushList();
      const cells = line
        .trim()
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim());
      (table ??= []).push(cells);
    } else if (line.startsWith("- ")) {
      flushPara();
      flushTable();
      if (!list || list.kind !== "ul") {
        flushList();
        list = { kind: "ul", items: [] };
      }
      list.items.push(line.slice(2).trim());
    } else if (/^\d+\.\s/.test(line)) {
      flushPara();
      flushTable();
      if (!list || list.kind !== "ol") {
        flushList();
        list = { kind: "ol", items: [] };
      }
      list.items.push(line.replace(/^\d+\.\s/, "").trim());
    } else if (line.trim() === "---") {
      flushAll();
      blocks.push({ kind: "hr" });
    } else if (line.trim() === "") {
      flushAll();
    } else {
      flushList();
      flushTable();
      para.push(line.trim());
    }
  }
  flushAll();
  return blocks;
}

/** Render one inline span (card text, table cell) with the same
 *  **bold** / *italic* / `code` subset. */
export { renderInline as renderInlineText };

/** Render one companion section's markdown body to React nodes. */
export function renderCompanionMarkdown(markdown: string): ReactNode[] {
  return parseBlocks(markdown).map((b, i) => {
    const key = `cb-${i}`;
    switch (b.kind) {
      case "h3":
        return (
          <h3 key={key} style={{ marginTop: 26, marginBottom: 6 }}>
            {renderInline(b.text, key)}
          </h3>
        );
      case "p":
        return (
          <p key={key} style={{ maxWidth: 760, lineHeight: 1.65, margin: "10px 0" }}>
            {renderInline(b.text, key)}
          </p>
        );
      case "ul":
        return (
          <ul key={key} style={{ maxWidth: 760, lineHeight: 1.6, margin: "10px 0" }}>
            {b.items.map((item, j) => (
              <li key={`${key}-${j}`} style={{ margin: "4px 0" }}>
                {renderInline(item, `${key}-${j}`)}
              </li>
            ))}
          </ul>
        );
      case "ol":
        return (
          <ol key={key} style={{ maxWidth: 760, lineHeight: 1.6, margin: "10px 0" }}>
            {b.items.map((item, j) => (
              <li key={`${key}-${j}`} style={{ margin: "4px 0" }}>
                {renderInline(item, `${key}-${j}`)}
              </li>
            ))}
          </ol>
        );
      case "table":
        return (
          <div key={key} style={{ overflowX: "auto", margin: "14px 0" }} role="region" aria-label={`Table: ${b.head.join(", ")}`} tabIndex={0}>
            <table className="mig-table">
              <caption className="sr-only">{`Table: ${b.head.join(", ")}`}</caption>
              <thead>
                <tr>
                  {b.head.map((c, j) => (
                    <th scope="col" key={`${key}-h${j}`}>{renderInline(c, `${key}-h${j}`)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((row, r) => (
                  <tr key={`${key}-r${r}`}>
                    {row.map((c, j) => (
                      <td key={`${key}-r${r}c${j}`}>{renderInline(c, `${key}-r${r}c${j}`)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "hr":
        return <hr key={key} style={{ border: "none", borderTop: "1px solid var(--line)", margin: "22px 0" }} />;
    }
  });
}

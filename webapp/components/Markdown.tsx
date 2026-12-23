import type { ReactNode } from "react";

/**
 * Minimal dependency-free Markdown renderer for lesson bodies
 * (R3-3R cure, Dec 22, 2026). The journey pages previously printed
 * the raw source — #, ##, ** and backticks visible. Covers the
 * subset the bodies actually use: ATX headings, paragraphs, flat
 * bullet/numbered lists, pipe tables, blockquotes, horizontal
 * rules, $$ display blocks, and inline `code`, **bold**, *italic*.
 * Renders React elements only — no raw HTML injection.
 */

/**
 * Presentation translation for the small LaTeX subset the lesson
 * bodies actually use (Dec 22, 2026 cure — FI2-M1 L03 printed raw
 * "$90.0 \div 2 =$" on the face). Identical content, readable
 * glyphs: \div → ÷, \ge → ≥, \le → ≤, \times → ×, \frac{a}{b} →
 * a/b, \sqrt{x} → √(x), and the $ math delimiters come off.
 * Applied to plain-text segments only — never inside code spans.
 */
function mathText(text: string): string {
  return text
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "$1/$2")
    .replace(/\\sqrt\{([^{}]+)\}/g, "√($1)")
    .replace(/\\div/g, "÷")
    .replace(/\\ge/g, "≥")
    .replace(/\\le/g, "≤")
    .replace(/\\times/g, "×")
    .replace(/\$/g, "");
}

function inline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  // Bold first, across the whole string: a bold span may itself
  // contain `code` spans (the FI2-M3 "Approved Increases" lead-in),
  // which code-first tokenizing used to shatter, leaving raw **
  // on the face. The bold's inner text recurses through inline().
  const boldSplit = text.split(/(\*\*[^*]+\*\*)/g);
  boldSplit.forEach((seg, si) => {
    if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
      out.push(
        <strong key={`${keyPrefix}-B${si}`}>
          {inline(seg.slice(2, -2), `${keyPrefix}-B${si}`)}
        </strong>,
      );
      return;
    }
    // Tokenize the non-bold segment on code spans, then italic.
    const parts = seg.split(/(`[^`]+`)/g);
    parts.forEach((part, pi) => {
      if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
        out.push(<code key={`${keyPrefix}-c${si}-${pi}`}>{part.slice(1, -1)}</code>);
        return;
      }
      const itParts = mathText(part).split(/(\*[^*]+\*)/g);
      itParts.forEach((ip, ii) => {
        if (ip.startsWith("*") && ip.endsWith("*") && ip.length > 1) {
          out.push(<em key={`${keyPrefix}-i${si}-${pi}-${ii}`}>{ip.slice(1, -1)}</em>);
        } else if (ip) {
          out.push(<span key={`${keyPrefix}-t${si}-${pi}-${ii}`}>{ip}</span>);
        }
      });
    });
  });
  return out;
}

export default function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;
  const nextKey = () => `md-${key++}`;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed === "") {
      i++;
      continue;
    }

    // Display math / $$ block (single or multi line).
    if (trimmed.startsWith("$$")) {
      const buf: string[] = [trimmed];
      i++;
      if (!trimmed.endsWith("$$") || trimmed.length < 4) {
        while (i < lines.length && !lines[i].trim().endsWith("$$")) {
          buf.push(lines[i].trim());
          i++;
        }
        if (i < lines.length) {
          buf.push(lines[i].trim());
          i++;
        }
      }
      const inner = mathText(buf.join(" ").replace(/\$\$/g, "").trim());
      blocks.push(
        <p key={nextKey()} style={{ textAlign: "center", fontFamily: "serif" }}>
          {inner}
        </p>,
      );
      continue;
    }

    // Heading.
    const h = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const content = inline(h[2], nextKey());
      if (level <= 2) blocks.push(<h3 key={nextKey()}>{content}</h3>);
      else if (level === 3) blocks.push(<h4 key={nextKey()}>{content}</h4>);
      else blocks.push(<h5 key={nextKey()}>{content}</h5>);
      i++;
      continue;
    }

    // Horizontal rule.
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={nextKey()} />);
      i++;
      continue;
    }

    // Pipe table: consecutive lines starting with |.
    if (trimmed.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const cells = lines[i]
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      if (rows.length > 0) {
        const [head, ...body] = rows;
        blocks.push(
          <table key={nextKey()}>
            <thead>
              <tr>
                {head.map((c, ci) => (
                  <th key={ci}>{inline(c, `${nextKey()}-th${ci}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci}>{inline(c, `${nextKey()}-td${ri}-${ci}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>,
        );
      }
      continue;
    }

    // List: consecutive bullet or numbered lines (indent-tolerant, flat).
    const isBullet = /^\s*[-*]\s+/.test(line);
    const isNumbered = /^\s*\d+[.)]\s+/.test(line);
    if (isBullet || isNumbered) {
      const items: string[] = [];
      const itemRe = isBullet ? /^\s*[-*]\s+(.*)$/ : /^\s*\d+[.)]\s+(.*)$/;
      while (i < lines.length) {
        const m = lines[i].match(itemRe);
        if (!m) break;
        items.push(m[1]);
        i++;
      }
      const lis = items.map((item, ii) => <li key={ii}>{inline(item, `${nextKey()}-li${ii}`)}</li>);
      blocks.push(isBullet ? <ul key={nextKey()}>{lis}</ul> : <ol key={nextKey()}>{lis}</ol>);
      continue;
    }

    // Blockquote.
    if (trimmed.startsWith(">")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        buf.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(<blockquote key={nextKey()}>{inline(buf.join(" "), nextKey())}</blockquote>);
      continue;
    }

    // Paragraph: consecutive plain lines joined.
    const buf: string[] = [trimmed];
    i++;
    while (i < lines.length) {
      const t = lines[i].trim();
      if (
        t === "" ||
        /^#{1,4}\s/.test(t) ||
        t.startsWith("|") ||
        t.startsWith("$$") ||
        t.startsWith(">") ||
        /^(-{3,}|\*{3,})$/.test(t) ||
        /^\s*[-*]\s+/.test(lines[i]) ||
        /^\s*\d+[.)]\s+/.test(lines[i])
      ) {
        break;
      }
      buf.push(t);
      i++;
    }
    blocks.push(<p key={nextKey()}>{inline(buf.join(" "), nextKey())}</p>);
  }

  return <>{blocks}</>;
}

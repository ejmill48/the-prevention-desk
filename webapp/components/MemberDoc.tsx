import { readFileSync } from "fs";
import path from "path";

/**
 * Renders a member-shelf master (webapp/data/member/*.md) — the shipped
 * copies of the members-exclusive masters. A deliberately small markdown
 * subset (headings, bold/italic inline, bullets, numbered lines, rules,
 * paragraphs): the masters use nothing beyond it, and rendering them
 * from the file keeps the shipped text byte-faithful to the master.
 */
function inline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <b key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</b>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <i key={`${keyPrefix}-${i}`}>{part.slice(1, -1)}</i>;
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

export default function MemberDoc({ file }: { file: string }) {
  const raw = readFileSync(path.join(process.cwd(), "data", "member", file), "utf8");
  const lines = raw.split("\n");
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  let listOrdered = false;
  const flush = (key: string) => {
    if (!list.length) return;
    const items = list.map((li, i) => <li key={`${key}-${i}`}>{inline(li, `${key}-${i}`)}</li>);
    blocks.push(
      listOrdered ? (
        <ol key={key}>{items}</ol>
      ) : (
        <ul key={key}>{items}</ul>
      ),
    );
    list = [];
  };
  lines.forEach((line, i) => {
    const key = `b${i}`;
    if (/^\s*-\s+/.test(line)) {
      if (listOrdered) flush(key);
      listOrdered = false;
      list.push(line.replace(/^\s*-\s+/, ""));
      return;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      if (!listOrdered && list.length) flush(key);
      listOrdered = true;
      list.push(line.replace(/^\s*\d+\.\s+/, ""));
      return;
    }
    flush(key);
    if (line.startsWith("### ")) blocks.push(<h4 key={key}>{inline(line.slice(4), key)}</h4>);
    else if (line.startsWith("## ")) blocks.push(<h3 key={key}>{inline(line.slice(3), key)}</h3>);
    else if (line.startsWith("# ")) blocks.push(<h2 key={key}>{inline(line.slice(2), key)}</h2>);
    else if (/^---+$/.test(line.trim())) blocks.push(<hr key={key} />);
    else if (line.trim()) blocks.push(<p key={key}>{inline(line, key)}</p>);
  });
  flush("bend");
  return <div className="member-doc">{blocks}</div>;
}

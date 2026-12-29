/**
 * Twee intake — a strict Twee 3 parser for the Scenario Farm.
 *
 * Parses a .twee source file into passages. This is the intake stage
 * only: it understands Twee's file grammar (passage headers, tags,
 * metadata JSON, the StoryData / StoryTitle special passages) and
 * nothing about scenarios. Malformed input is a parse refusal with a
 * named reason — never a best-effort parse.
 *
 * Grammar notes (Twee 3):
 *  - A passage begins at a line starting with "::" .
 *  - Header: :: Name [tag tag] {"metadata": "json"}
 *  - StoryData's body is a JSON object; its "start" field names the
 *    start passage.
 *  - Non-empty content before the first passage header is malformed.
 */

export class TweeParseError extends Error {
  constructor(reason, line) {
    super(reason);
    this.name = "TweeParseError";
    this.reason = reason;
    this.line = line ?? null;
  }
}

const HEADER_RE = /^::\s*(.+?)\s*$/;

function parseHeader(raw, lineNo) {
  // raw is the text after "::"
  let rest = raw.trim();
  let metadata = null;
  let tags = [];

  // Metadata JSON is the trailing {...} group.
  if (rest.endsWith("}")) {
    const open = rest.lastIndexOf("{");
    if (open === -1) throw new TweeParseError(`passage header has a closing brace with no opening brace: ":: ${raw}"`, lineNo);
    const jsonText = rest.slice(open);
    try {
      metadata = JSON.parse(jsonText);
    } catch {
      throw new TweeParseError(`passage header metadata is not valid JSON: "${jsonText}"`, lineNo);
    }
    rest = rest.slice(0, open).trim();
  } else if (rest.includes("{")) {
    throw new TweeParseError(`passage header has an unclosed metadata brace: ":: ${raw}"`, lineNo);
  }

  // Tags are the trailing [...] group.
  if (rest.endsWith("]")) {
    const open = rest.lastIndexOf("[");
    if (open === -1) throw new TweeParseError(`passage header has a closing bracket with no opening bracket: ":: ${raw}"`, lineNo);
    const tagText = rest.slice(open + 1, -1).trim();
    tags = tagText === "" ? [] : tagText.split(/\s+/);
    rest = rest.slice(0, open).trim();
  } else if (rest.includes("[")) {
    throw new TweeParseError(`passage header has an unclosed tag bracket: ":: ${raw}"`, lineNo);
  }

  const name = rest;
  if (name === "") throw new TweeParseError("passage header carries no name", lineNo);
  return { name, tags, metadata };
}

/**
 * Parse Twee source text.
 * Returns { storyData, storyTitle, passages } where passages is an
 * ordered array of { name, tags, metadata, body, line } (body is the
 * raw text, lines joined with "\n", trailing blank lines trimmed).
 * Throws TweeParseError on malformed input.
 */
export function parseTwee(source) {
  if (typeof source !== "string" || source.trim() === "") {
    throw new TweeParseError("empty story file — no passages found");
  }
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const passages = [];
  let current = null;
  let bodyLines = [];

  const flush = () => {
    if (current) {
      // Trim trailing blank lines from the body; keep interior as-is.
      while (bodyLines.length && bodyLines[bodyLines.length - 1].trim() === "") bodyLines.pop();
      current.body = bodyLines.join("\n");
      passages.push(current);
    }
    bodyLines = [];
  };

  lines.forEach((line, i) => {
    const lineNo = i + 1;
    if (line.startsWith("::")) {
      const m = line.match(HEADER_RE);
      if (!m) throw new TweeParseError(`unparseable passage header: "${line}"`, lineNo);
      flush();
      const { name, tags, metadata } = parseHeader(m[1], lineNo);
      current = { name, tags, metadata, body: "", line: lineNo };
    } else if (current === null) {
      if (line.trim() !== "") {
        throw new TweeParseError(`content before the first passage header: "${line.trim()}"`, lineNo);
      }
    } else {
      bodyLines.push(line);
    }
  });
  flush();

  if (passages.length === 0) throw new TweeParseError("no passages found");

  const seen = new Map();
  for (const p of passages) {
    if (seen.has(p.name)) {
      throw new TweeParseError(`duplicate passage name "${p.name}" (first at line ${seen.get(p.name)}, again at line ${p.line})`, p.line);
    }
    seen.set(p.name, p.line);
  }

  let storyData = null;
  const sd = passages.find((p) => p.name === "StoryData");
  if (sd) {
    try {
      storyData = JSON.parse(sd.body);
    } catch {
      throw new TweeParseError(`StoryData passage body is not valid JSON`, sd.line);
    }
    if (storyData === null || typeof storyData !== "object" || Array.isArray(storyData)) {
      throw new TweeParseError("StoryData passage body is not a JSON object", sd.line);
    }
  }

  const st = passages.find((p) => p.name === "StoryTitle");
  const storyTitle = st ? st.body.trim() : null;

  return { storyData, storyTitle, passages };
}

/**
 * Tutor Gate — module loader.
 *
 * The gate drives the REAL tutor service exports (lib/tutor/service.ts)
 * in-process. This loader transpiles the service's full import closure
 * with the repo's own TypeScript compiler (the estate's harness pattern,
 * generalized) and mirrors it as real files under .build/, so bare
 * package imports (@supabase/supabase-js) still resolve from
 * webapp/node_modules exactly as they do for the app.
 *
 * The shims are framework transports only, never tutor logic:
 * "next/headers" (the request transport — the gate never reads a
 * session cookie; it constructs ServerAccess through the same pure
 * helpers entitlements.server's buildAccess uses) and "next/server"
 * (the response constructor — entitlements.server's one use,
 * entitlementsDegradedResponse, is called only by app/api route
 * handlers outside this closure, and next@16 ships no exports map,
 * so raw Node ESM cannot resolve the subpath unaided). Each shim
 * only needs to exist for its import to resolve; its members throw
 * if ever called. Service, guard, grounding, usage, provider all
 * run as shipped.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "../../node_modules/typescript/lib/typescript.js";

export const GATE_DIR = dirname(fileURLToPath(import.meta.url));
export const WEBAPP = resolve(GATE_DIR, "..", "..");
export const BUILD_DIR = join(GATE_DIR, ".build");

const SHIMS = {
  "next/headers": `// Gate shim for the framework request transport (never called by the gate).
export async function cookies() { throw new Error("next/headers is unavailable in the tutor-gate harness"); }
export async function headers() { throw new Error("next/headers is unavailable in the tutor-gate harness"); }
export async function connection() { throw new Error("next/headers is unavailable in the tutor-gate harness"); }
export async function draftMode() { throw new Error("next/headers is unavailable in the tutor-gate harness"); }
`,
  "next/server": `// Gate shim for the framework's response constructor.
// The gate's closure reaches exactly one member — NextResponse.json,
// inside entitlements.server's entitlementsDegradedResponse, whose
// callers are all app/api route handlers OUTSIDE this closure; no
// gate-exercised path calls it. The binding exists so the import
// resolves under raw Node ESM (next@16 ships no exports map, so the
// "next/server" subpath cannot resolve unaided); the member throws
// if ever called, so a future gate path that reaches it fails loud
// instead of grading against a fabricated response.
export class NextResponse extends Response {
  static json() { throw new Error("next/server is unavailable in the tutor-gate harness"); }
}
`,
  "server-only": `// Gate shim: the package is a marker module with no runtime behavior.
export {};
`,
};

function resolveLocal(spec, fromFile) {
  const base = spec.startsWith("@/")
    ? join(WEBAPP, spec.slice(2))
    : resolve(dirname(fromFile), spec);
  const tries = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.mjs`,
    `${base}.json`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
    join(base, "index.js"),
  ];
  for (const t of tries) if (existsSync(t) && !t.endsWith(".map")) return t;
  return null;
}

function mirrorPath(srcFile) {
  return join(BUILD_DIR, relative(WEBAPP, srcFile));
}

function outPathFor(srcFile) {
  if (srcFile.endsWith(".json")) return mirrorPath(srcFile) + ".js";
  return mirrorPath(srcFile).replace(/\.tsx?$/, ".js");
}

const SPEC_RE = /(from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g;

export function buildClosure(entries) {
  rmSync(BUILD_DIR, { recursive: true, force: true });
  mkdirSync(BUILD_DIR, { recursive: true });
  writeFileSync(join(BUILD_DIR, "package.json"), JSON.stringify({ type: "module" }));
  const seen = new Map(); // srcFile -> outPath
  const bare = new Set();
  const queue = [...entries];
  while (queue.length) {
    const src = queue.shift();
    if (seen.has(src)) continue;
    const out = outPathFor(src);
    seen.set(src, out);
    mkdirSync(dirname(out), { recursive: true });
    if (src.endsWith(".json")) {
      const raw = readFileSync(src, "utf8");
      writeFileSync(out, `export default ${raw};\n`);
      continue;
    }
    const source = readFileSync(src, "utf8");
    let js = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
      fileName: src,
    }).outputText;
    js = js.replace(SPEC_RE, (m, pre, spec) => {
      if (spec in SHIMS) {
        const shimPath = join(BUILD_DIR, "__shims__", spec.replace(/\//g, "-") + ".js");
        mkdirSync(dirname(shimPath), { recursive: true });
        if (!existsSync(shimPath)) writeFileSync(shimPath, SHIMS[spec]);
        const rel = relative(dirname(out), shimPath).replace(/\\/g, "/");
        return `${pre}"${rel.startsWith(".") ? rel : "./" + rel}"`;
      }
      if (spec.startsWith(".") || spec.startsWith("@/")) {
        const target = resolveLocal(spec, src);
        if (!target) throw new Error(`[tutor-gate loader] cannot resolve "${spec}" from ${src}`);
        if (!seen.has(target)) queue.push(target);
        const rel = relative(dirname(out), outPathFor(target)).replace(/\\/g, "/");
        return `${pre}"${rel.startsWith(".") ? rel : "./" + rel}"`;
      }
      bare.add(spec);
      return m; // bare package import: node_modules resolution from .build
    });
    writeFileSync(out, js);
  }
  return { modules: seen.size, bare: [...bare].sort() };
}

export async function importBuilt(relPath) {
  return import(`file://${join(BUILD_DIR, relPath)}`);
}

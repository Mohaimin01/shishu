#!/usr/bin/env node
/**
 * verify-basepath.mjs — regression guard for the v0.5 "empty site" bug.
 *
 * Bug class: client code reads a NON-public env var (e.g. process.env.GITHUB_PAGES)
 * to build the GitHub Pages base path. Next.js inlines only NEXT_PUBLIC_* values
 * into the client bundle, so at runtime in the browser the value is undefined,
 * BASE_PATH becomes "", and every fetch of /lexicon, /quiz, /readings data hits
 * the domain root instead of /shishu/... and 404s — the site shell renders but
 * shows zero content.
 *
 * Checks (run against a built `out/` directory):
 *  1. No client chunk may contain the BARE env name GITHUB_PAGES at runtime —
 *     a leaked non-NEXT_PUBLIC env name in the bundle means a runtime lookup
 *     that is undefined in the browser, i.e. the bug. (A leftover runtime
 *     lookup of NEXT_PUBLIC_GITHUB_PAGES is fine in local builds where the
 *     var is unset: it evaluates falsy and BASE_PATH stays "", which is the
 *     correct local behavior.)
 *  2. When built with NEXT_PUBLIC_GITHUB_PAGES=true, at least one client chunk
 *     must contain the baked-in "/shishu" prefix (the inlined constant).
 *
 * Usage: node scripts/verify-basepath.mjs <path-to-out-dir>
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const outDir = process.argv[2];
if (!outDir) {
  console.error("usage: node scripts/verify-basepath.mjs <out-dir>");
  process.exit(2);
}

async function listJsFiles(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await listJsFiles(p)));
    else if (entry.name.endsWith(".js")) files.push(p);
  }
  return files;
}

const staticDir = join(outDir, "_next", "static");
let chunks = [];
try {
  chunks = await listJsFiles(staticDir);
} catch {
  console.error(`verify-basepath: no ${staticDir} — is this a Next.js export?`);
  process.exit(2);
}
if (chunks.length === 0) {
  console.error(`verify-basepath: no .js chunks under ${staticDir}`);
  process.exit(2);
}

let failures = [];

// 1. No bare (non-NEXT_PUBLIC) env lookup may survive into the client bundle.
//    The lookbehind skips the tail of NEXT_PUBLIC_GITHUB_PAGES, which is a
//    legitimate runtime lookup in local builds where the var is unset.
const BARE_ENV_NAME = /(?<!NEXT_PUBLIC_)GITHUB_PAGES/;
const leaked = [];
for (const f of chunks) {
  const src = await readFile(f, "utf8");
  if (BARE_ENV_NAME.test(src)) leaked.push(f);
}
if (leaked.length > 0) {
  failures.push(
    `client chunks still reference GITHUB_PAGES at runtime (env var name leaked into the bundle — \
it must be NEXT_PUBLIC_GITHUB_PAGES so Next.js inlines it):\n  ${leaked.join("\n  ")}`,
  );
}

// 2. Pages builds must have the prefix baked in.
if (process.env.NEXT_PUBLIC_GITHUB_PAGES === "true") {
  let baked = false;
  for (const f of chunks) {
    if ((await readFile(f, "utf8")).includes('"/shishu"')) {
      baked = true;
      break;
    }
  }
  if (!baked) {
    failures.push(
      'no client chunk contains the "/shishu" prefix — BASE_PATH was not inlined; \
client fetches will 404 under the GitHub Pages project path',
    );
  }
}

if (failures.length > 0) {
  console.error("verify-basepath: FAILED");
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}

console.log(
  `verify-basepath: OK (${chunks.length} chunks checked${process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" ? ', "/shishu" prefix baked in' : ""})`,
);

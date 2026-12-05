// Shared base path. Blank locally; "/shishu" for GitHub Pages builds.
//
// IMPORTANT: the flag must be a NEXT_PUBLIC_* env var. Next.js inlines only
// NEXT_PUBLIC_* values into the CLIENT bundle; a bare name (we used
// GITHUB_PAGES) survives as a runtime `process.env.X` lookup, is undefined
// in the browser, and every client-side fetch of /lexicon, /quiz and
// /readings data then hits the domain root and 404s under the project path
// (the "site loads but has zero content" bug). scripts/verify-basepath.mjs
// guards against this exact regression.
export const BASE_PATH =
  process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" ? "/shishu" : "";

/** Prefixes a root-absolute asset path with the base path (for raw <img src> etc.). */
export function assetPath(p: string): string {
  return `${BASE_PATH}${p}`;
}

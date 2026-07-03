#!/usr/bin/env node
/**
 * Phase self-check — DOM-aware, uses static export HTML.
 * More reliable than curl+grep on streaming SSR.
 *
 * Usage: node scripts/check-phase2.mjs [baseUrl]
 *   Default baseUrl reads from .next/server/app/ static HTML files.
 */

import { readFileSync } from "node:fs";
import { globSync } from "glob";

const BASE = process.argv[2] || null;
const PHASE = 2;
const TOTAL = 16;

let pass = 0;
let fail = 0;

function t(name, fn) {
  const ok = fn();
  if (ok) { pass++; console.log(`  ✅ ${name}`); }
  else     { fail++; console.log(`  ❌ ${name}`); }
}

// Load match HTMLs from static export
const matchFiles = globSync(".next/server/app/match/*.html");
const sampleMatch = (n) => {
  if (!matchFiles[n]) throw new Error(`No match file at index ${n}`);
  return readFileSync(matchFiles[n], "utf-8");
};

console.log(`=== PHASE ${PHASE} SELF-CHECK (static HTML, ${matchFiles.length} match pages) ===\n`);

// 01: Permalinks exist (at least 78 match files)
t("01 Permalinks exist (≥78)", () => matchFiles.length >= 78);

// 02: 404 page
const notFoundHtml = readFileSync(".next/server/app/_not-found.html", "utf-8");
t("02 404 page rendered", () => notFoundHtml.includes("404") || notFoundHtml.includes("not found") || notFoundHtml.includes("Not Found"));

// 03: SSR team names
const html1 = sampleMatch(0);
t("03 SSR team names", () => /Canada|Mexico|Argentina|Brazil|France|England|Spain|Germany/i.test(html1));

// 04: Title tag
t("04 Title tag", () => /<title>.*vs.*CoderCup<\/title>/.test(html1));

// 05: Flag alt text
t("05 Flag alt text (≥2)", () => (html1.match(/alt="[^"]*flag"/gi) || []).length >= 2);

// 06: Time element with datetime
t("06 Time element", () => /<time[^>]*dateTime="[^"]+"/.test(html1));

// 07: Venue present
t("07 Venue visible", () => /Stadium|stadium|NRG|Azteca|MetLife|SoFi|Arrowhead|Mercedes|Lumen|Hard Rock|BC Place|BMO|Estadio|Gillette|Lincoln|Levi/i.test(html1));

// 08: Round label
t("08 Round label", () => /GROUP [A-L]|R32|ROUND OF|QUARTER-FINAL|SEMI-FINAL|FINAL|THIRD-PLACE/i.test(html1));

// 09: Back navigation
t("09 Back to bracket link", () => /Back to bracket|href="\/"/.test(html1));

// 10: OG tags
t("10 OG tags", () => /og:title/.test(html1) && /og:description/.test(html1));

// 11: Sitemap — check .next/server/app/ for sitemap
const sitemapPath = globSync(".next/server/app/sitemap.xml*").filter(f => f.endsWith('.html') || f.endsWith('.rsc'))[0];
t("11 Sitemap ≥78 URLs", () => {
  if (!sitemapPath) return false;
  const sitemapContent = readFileSync(sitemapPath, "utf-8");
  return (sitemapContent.match(/<loc>/g) || []).length >= 78;
});

// 12: CSP header (check next.config.mjs)
const nextConfig = readFileSync("next.config.mjs", "utf-8");
t("12 CSP header configured", () => nextConfig.includes("Content-Security-Policy"));

// 13: X-Frame-Options
t("13 X-Frame-Options configured", () => nextConfig.includes("X-Frame-Options"));

// 14: Canonical link
t("14 Canonical link", () => /canonical/.test(html1));

// 15: Tab nav stub (≥5 tabs)
t("15 Tab nav stub (≥5)", () => (html1.match(/role="tab"/g) || []).length >= 5);

// 16: Prediction block visible (Phase 3 forward-compat check — bonus)
t("16 Prediction block", () => /AI Prediction|Predicted|probability/.test(html1));

console.log(`\n=== PHASE ${PHASE}: ${pass} / ${TOTAL} ===`);
process.exit(fail > 0 ? 1 : 0);

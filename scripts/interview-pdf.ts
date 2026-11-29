// The interview's PDF: the English words of /firefighter (src/copy/en.json, interview.* and its questions in the
// page's order) laid out for paper and printed by headless Chrome to public/interviews/firefighter.pdf, which the build
// serves at /interviews/firefighter.pdf. Its colours are the Daylight theme's tokens (src/theme.ts), its headings the
// game's Chakra Petch (site/assets/fonts). Run it again after the interview's English words change, and commit the PDF.
//   bun run scripts/interview-pdf.ts
import puppeteer from "puppeteer-core";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { THEMES } from "../src/theme";
import { QA } from "../src/pages/Interview";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "public/interviews/firefighter.pdf");
type Copy = { interview: { title: string; lede: string; q: string; a: string; qa: Record<string, { q: string; a: string }> } };
const iv = (JSON.parse(readFileSync(join(ROOT, "src/copy/en.json"), "utf8")) as Copy).interview;
const c = THEMES.find((x) => x.id === "mad-day")!.colors;
const font = (w: number) => `data:font/woff2;base64,${readFileSync(join(ROOT, `site/assets/fonts/chakra-petch-latin-${w}-normal.woff2`)).toString("base64")}`;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const missing = QA.filter((k) => !iv.qa[k]);
if (missing.length) { console.error(`src/copy/en.json lacks ${missing.join(", ")}`); process.exit(1); }

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(iv.title)}</title><style>
@font-face { font-family: "Chakra Petch"; font-weight: 600; src: url(${font(600)}) format("woff2"); }
@font-face { font-family: "Chakra Petch"; font-weight: 700; src: url(${font(700)}) format("woff2"); }
@page { size: Letter; margin: 0.9in 0.95in 0.85in; }
body { margin: 0; color: ${c.ink}; font: 11pt/1.5 Georgia, "DejaVu Serif", serif; }
h1 { font: 700 24pt/1.15 "Chakra Petch", sans-serif; margin: 0 0 10pt; }
.lede { color: ${c.ink2}; font-size: 12pt; margin: 0 0 6pt; }
.site { color: ${c.mute}; font: 9pt/1.4 "DejaVu Sans", sans-serif; margin: 0 0 20pt; padding-bottom: 14pt; border-bottom: 1.5pt solid ${c.brand}; }
.who { display: block; font: 600 8.5pt/1 "Chakra Petch", sans-serif; letter-spacing: .06em; text-transform: uppercase; color: ${c.mute}; margin: 0 0 3pt; }
.q { font-weight: bold; margin: 16pt 0 6pt; break-after: avoid; }
.q + .a .who { color: ${c.brand}; }
.a p { margin: 0 0 7pt; orphans: 3; widows: 3; }
</style></head><body>
<h1>${esc(iv.title)}</h1>
<p class="lede">${esc(iv.lede)}</p>
<p class="site">pixeldodge.com/firefighter</p>
${QA.map((k) => `<div class="q"><span class="who">${esc(iv.q)}</span>${esc(iv.qa[k]!.q)}</div>
<div class="a"><span class="who">${esc(iv.a)}</span>${iv.qa[k]!.a.split("\n\n").map((p) => `<p>${esc(p)}</p>`).join("")}</div>`).join("\n")}
</body></html>`;

const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  mkdirSync(join(ROOT, "public/interviews"), { recursive: true });
  await page.pdf({
    path: OUT, format: "Letter", printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: `<div style="width:100%;font:8pt sans-serif;color:${c.mute};text-align:center"><span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
  });
} finally { await browser.close(); }
console.log(`wrote ${OUT} (${statSync(OUT).size} bytes)`);

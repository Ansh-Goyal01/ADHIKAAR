/* The pictures on the site, drawn in code so anyone can change them.
 *
 *   npm i playwright && node scripts/art/draw.mjs   (needs Python with Pillow too)
 *
 * One scene, cut into pieces: the plains behind, the two women, the tree, its
 * shade, the bicycle, the milestone. The panchayat wall itself is ordinary
 * HTML (components/home/wall.tsx), because the words on it are real results. */

import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const f = (n) => n.toFixed(1);
// a misty line of trees: overlapping crowns, taller here and there
const treeline = (y, amp, seed, fill, w = 1440, x0 = -10) => { const r = rng(seed); let o = `<path d="M${x0} ${y - 3} H${w + 20} V${y + 60} H${x0}z"/>`; let x = x0, big = 0; while (x < w + 20) { if (r() > 0.93) big = 5 + r() * 6; const k = big > 0 ? 1.55 : 0.75; big--; const h = amp * k * (0.6 + r() * 0.55), wd = h * (0.62 + r() * 0.5); o += `<ellipse cx="${f(x)}" cy="${f(y - h * 0.62)}" rx="${f(wd)}" ry="${f(h * 0.72)}"/><ellipse cx="${f(x + wd * 0.6)}" cy="${f(y - h * 0.3)}" rx="${f(wd * 0.8)}" ry="${f(h * 0.5)}"/>`; x += wd * (0.75 + r() * 0.7); } return `<g fill="${fill}">${o}</g>`; };
// foliage from many leaves, three tones, lit from the left
const crown = (cx, cy, rx, ry, n, seed, tones, size = 1) => { const r = rng(seed); let o = ["", "", ""]; for (let i = 0; i < n; i++) { const a = r() * 6.283, k = Math.sqrt(r()), x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k; const lit = (cx - x) / rx * 0.5 + (cy - y) / ry * 0.7 + (r() - 0.5) * 0.9; const t = lit > 0.35 ? 2 : lit > -0.25 ? 1 : 0; const l = (9 + r() * 9) * size; const g = r() * 180; o[t] += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(l)}" ry="${f(l * 0.36)}" transform="rotate(${f(g)} ${f(x)} ${f(y)})"/>`; } return o.map((s, i) => `<g fill="${tones[i]}">${s}</g>`).join(""); };
const SK = "#8a5636", SK2 = "#a06a45";
const elder = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-20 -6 q-2 -12 4 -16 h12 q3 8 0 16z M10 -6 q-2 -10 3 -16 h12 q3 8 1 16z" fill="${SK}"/><path d="M-24 0 q0 -8 10 -8 h12 q4 4 2 8z M6 0 q0 -8 10 -8 h12 q4 4 2 8z" fill="#3a2a22"/>
<path d="M-34 -158 C-42 -110 -48 -60 -46 -12 Q-8 -4 46 -10 C50 -64 46 -116 36 -158z" fill="#34506b"/><path d="M-46 -26 L-46 -12 Q-8 -4 46 -10 L47 -24 Q-6 -17 -46 -26z" fill="#d6a23c"/>
<path d="M-18 -146 q-10 66 -9 124 M4 -140 q2 60 1 122 M24 -146 q9 60 9 124" stroke="#243b52" stroke-width="2.4" fill="none" opacity=".75"/>
<path d="M-24 -262 C-28 -300 28 -302 27 -262 C30 -244 48 -236 52 -212 C60 -168 58 -122 46 -84 C22 -84 6 -96 -12 -108 C-34 -124 -50 -164 -48 -208 C-46 -234 -28 -242 -24 -262z" fill="#3f5f7d"/>
<path d="M-12 -108 C6 -96 22 -84 46 -84 L48 -98 C28 -98 10 -110 -6 -121z" fill="#d6a23c"/>
<path d="M-14 -286 C2 -262 6 -226 30 -110 M-32 -222 C-20 -180 -6 -146 14 -116 M20 -262 C30 -220 44 -190 50 -130" stroke="#2c4660" stroke-width="2.4" fill="none" opacity=".7"/>
<path d="M-24 -262 C-28 -300 10 -304 20 -286 C4 -292 -14 -286 -16 -258z" fill="#6d8ba6" opacity=".55"/>
<path d="M-47 -204 C-62 -176 -64 -156 -52 -136 L-38 -142 C-44 -160 -42 -178 -34 -196z" fill="#7c3e3a"/>
<g transform="rotate(-8 -52 -140)"><path d="M-84 -176 h42 v58 h-42z" fill="#f4e7c4"/><path d="M-84 -176 h42 v6 h-42z" fill="#fff"/><path d="M-88 -170 h42 v58 h-42z" fill="#c9913a"/><path d="M-82 -158 h22 M-82 -150 h16" stroke="#7a4f16" stroke-width="2"/></g><path d="M-40 -148 q-12 0 -17 9 q-3 9 5 10 q9 1 16 -8z" fill="${SK}"/></g>`;
const younger = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M-18 -8 h14 l1 -12 h-15z M8 -8 h14 l0 -12 h-14z" fill="${SK2}"/><path d="M-24 0 q0 -9 12 -9 h8 q4 4 2 9z M6 0 q-1 -9 8 -9 h10 q4 4 2 9z" fill="#6d2f22"/>
<path d="M-26 -96 C-28 -60 -24 -40 -20 -17 h18 C0 -44 0 -66 0 -92z M2 -92 C4 -60 6 -40 6 -17 h18 C28 -44 30 -66 28 -96z" fill="#efe3c8"/><path d="M2 -92 C4 -60 6 -40 6 -17 h6 C10 -44 10 -66 10 -92z" fill="#cdbd9a"/>
<path d="M-30 -224 q-8 34 -4 62 C-38 -130 -42 -104 -42 -78 Q-2 -70 42 -78 C42 -104 36 -132 30 -162 q6 -30 2 -62 q-30 -12 -62 0z" fill="#b5502f"/><path d="M10 -228 q14 0 22 4 q4 32 -2 62 C36 -132 42 -104 42 -78 q-12 3 -24 4 C20 -120 18 -170 10 -228z" fill="#97401f"/><path d="M-42 -86 Q-2 -78 42 -86 L42 -78 Q-2 -70 -42 -78z" fill="#efc87a"/>
<path d="M-28 -214 C-50 -226 -76 -240 -92 -250" stroke="#b5502f" stroke-width="19" stroke-linecap="round" fill="none"/><path d="M-90 -249 C-108 -259 -118 -265 -130 -272" stroke="${SK2}" stroke-width="10.5" stroke-linecap="round" fill="none"/><path d="M-129 -272 l-15 -7" stroke="${SK2}" stroke-width="5.5" stroke-linecap="round"/>
<path d="M30 -214 C44 -188 46 -166 42 -142" stroke="#97401f" stroke-width="18" stroke-linecap="round" fill="none"/><path d="M42 -146 C42 -132 36 -124 28 -120" stroke="${SK2}" stroke-width="10" stroke-linecap="round" fill="none"/><rect x="17" y="-140" width="14" height="26" rx="2.5" fill="#1d2529" transform="rotate(-14 24 -126)"/>
<path d="M-9 -228 v-18 h20 v18 q-10 7 -20 0z" fill="#8a5636"/><path d="M-21 -262 q0 -22 20 -23 q21 1 21 24 q0 22 -18 28 q-16 0 -21 -14z" fill="${SK2}"/><path d="M-14 -280 q8 -14 24 -8 q18 8 14 32 q-2 16 -12 22 q-12 2 -14 -10 q-4 -18 -12 -36z" fill="#231711"/>
<path d="M10 -240 q10 20 6 42 q-4 26 0 50" stroke="#231711" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M15 -148 l-3 14 h8z" fill="#efc87a"/>
<path d="M-30 -226 Q0 -206 32 -226 L34 -214 Q2 -192 -31 -214z" fill="#2f6b5a"/><path d="M-31 -218 q-8 46 0 92 l13 -3 q-7 -40 -2 -84z" fill="#2f6b5a"/></g>`;
const cycle = (x, y, s) => { const w = (cx) => `<circle cx="${cx}" cy="-40" r="38" fill="none" stroke="#23282a" stroke-width="4"/><circle cx="${cx}" cy="-40" r="34" fill="none" stroke="#8c9291" stroke-width="1.2"/>${[...Array(12)].map((_, i) => `<path d="M${cx} -40 L${f(cx + 35 * Math.cos(i * 0.5236))} ${f(-40 + 35 * Math.sin(i * 0.5236))}" stroke="#7d8382" stroke-width=".8"/>`).join("")}<circle cx="${cx}" cy="-40" r="4" fill="#23282a"/>`; return `<g transform="translate(${x} ${y}) scale(${s})">${w(0)}${w(124)}<path d="M0 -40 L38 -92 L104 -92 M38 -92 L54 -38 L104 -92 M0 -40 L54 -38 M124 -40 L102 -104" stroke="#1f3b33" stroke-width="4.5" fill="none" stroke-linejoin="round"/><path d="M38 -92 L34 -106" stroke="#23282a" stroke-width="4"/><path d="M20 -108 q14 -5 32 1 q-4 6 -14 6 q-14 0 -18 -7z" fill="#3a2118"/><path d="M102 -104 q-4 -10 6 -11 h14 q6 1 4 7" stroke="#23282a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-20 -86 h50 M-16 -86 L0 -42" stroke="#23282a" stroke-width="3" fill="none"/><path d="M-22 -89 h42 v-20 h-42z" fill="#a88a5a"/><path d="M-8 -109 v20 M8 -109 v20" stroke="#7b6138" stroke-width="2"/><circle cx="54" cy="-38" r="9" fill="none" stroke="#23282a" stroke-width="3"/><path d="M54 -38 l8 14 M58 -24 h10" stroke="#23282a" stroke-width="3"/></g>`; };
const milestone = (x, y, s, cap, a, b, c = "") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M38 0 V-84 A38 38 0 0 0 0 -122 h10 A38 38 0 0 1 49 -84 V0z" fill="#b9b19c"/><path d="M-38 0 V-84 A38 38 0 0 1 38 -84 V0z" fill="#f7f2e4"/><path d="M-38 -80 V-84 A38 38 0 0 1 38 -84 V-80z" fill="${cap}"/><g fill="#1f2422" text-anchor="middle" font-family="Anek Devanagari Variable,Anek Latin Variable"><text y="-52" font-size="21" font-weight="700">${a}</text><text y="-20" font-size="29" font-weight="800">${b}</text><text y="-5" font-size="11" font-weight="600">${c}</text></g></g>`;

// ---- the plains: Uttar Pradesh is flat, so no hills ------------------------
const furrows = (x0, x1, y0, y1, n, c, o) => [...Array(n)].map((_, i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); const k = (y0 - 470) / (y1 - 470); return `<path d="M${f(430 + (x - 430) * k)} ${y0} L${f(x)} ${y1}" stroke="${c}" stroke-width="2" opacity="${o}"/>`; }).join("");
const DEFS = `<defs><radialGradient id="sun"><stop stop-color="#fff6dc"/><stop offset=".18" stop-color="#ffe9b4"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0"/></radialGradient><linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f6e6c4" stop-opacity="0"/><stop offset="1" stop-color="#f6e6c4" stop-opacity=".85"/></linearGradient><linearGradient id="gr" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#cfae78"/><stop offset="1" stop-color="#b8945f"/></linearGradient></defs>`;
const far = (x0, x1, tower, pylons, glow = 230) => `<ellipse cx="430" cy="452" rx="230" ry="${glow}" fill="url(#sun)"/><circle cx="430" cy="464" r="29" fill="#fffaf0"/>${treeline(474, 15, 11, "#c5cdb4", x1, x0)}<g fill="#b3bfa6" transform="translate(${tower - 576} 0)"><path d="M566 474 l5 -58 M586 474 l-5 -58 M576 474 v-58" stroke="#b3bfa6" stroke-width="2.4"/><path d="M558 416 h36 v-17 q-18 -9 -36 0z"/></g>${pylons.map((x) => `<path transform="translate(${x - 50} 0)" d="M42 474 l8 -96 l8 96 M44 440 h12 M46 410 h8 M36 392 h28 M39 402 h22" stroke="#b3bfa6" stroke-width="1.8" fill="none"/>`).join("")}${treeline(486, 17, 27, "#9fb18f", x1, x0)}<rect x="${x0}" y="440" width="${x1 - x0}" height="56" fill="url(#mist)"/>${treeline(500, 15, 5, "#718f6c", x1, x0)}`;
const near = (x0, x1) => `<path d="M${x0} 494 H${x1} V820 H${x0}z" fill="#d2ab4f"/><path d="M${x0} 494 H${x1} V526 L${x0} 520z" fill="#a9ab5a"/><path d="M${x0} 520 L300 512 L180 620 L${x0} 668z" fill="#e0bd4d"/><path d="M${x0} 520 L-40 516 L-330 640 L${x0} 660z" fill="#9aa95a"/><path d="M455 512 L${x1} 522 V640 L560 612z" fill="#88a058"/><path d="M455 512 L${x1} 522" stroke="#6f7f45" stroke-width="3"/>${furrows(-2600, 2300, 512, 760, 94, "#a57f2c", 0.55)}<path d="M424 498 h11 L520 820 H210z" fill="#8b8274"/><path d="M424 498 h4 L262 820 h-52z" fill="#a4998a"/><path d="M424 498 L210 820" stroke="#cdb98d" stroke-width="5"/><path d="M435 498 L520 820" stroke="#cdb98d" stroke-width="5"/>`;
const svg = (x, y, w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${DEFS}${body}</svg>`;
const g = 726; // where the wall meets the ground

const PIECES = {
  // name: [svg, scale, webp quality]
  plains: [svg(-560, 340, 2560, 480, `${far(-570, 800, 576, [50, -290], 108)}${near(-570, 800)}<path d="M-560 748 Q-240 700 200 702 Q470 704 640 ${g} H2000 V820 H-560z" fill="url(#gr)"/><path d="M-560 790 Q500 728 2000 776 V820 H-560z" fill="#a8854f" opacity=".35"/>`), 1, 72],
  "plains-small": [svg(-210, 376, 1280, 236, `${far(-220, 1080, 640, [240, -120, 960], 75)}${near(-220, 1080)}`), 1, 70],
  women: [svg(1120, 416, 330, 352, `<path d="M1190 ${g + 26} q90 14 226 16 q28 8 0 16 q-150 -2 -258 -22z" fill="#5d452a" opacity=".3"/>${younger(1282, g + 22, 1.02)}${elder(1391, g + 34, 1)}`), 2, 86],
  tree: [svg(1080, 70, 500, 700, `<path d="M1420 ${g + 24} C1412 600 1424 480 1392 330 L1440 300 C1462 420 1452 590 1476 ${g + 24} q-28 12 -56 0z" fill="#5b4330"/><path d="M1452 ${g + 27} C1446 600 1450 470 1424 330 L1440 300 C1462 420 1452 590 1476 ${g + 24}z" fill="#46321f"/><path d="M1396 350 C1370 290 1330 262 1290 236 l8 -8 C1350 248 1390 270 1420 310z" fill="#5b4330"/>${crown(1340, 178, 200, 94, 960, 3, ["#2f4a2f", "#4a6b3a", "#7c9350"])}${crown(1190, 214, 96, 44, 260, 8, ["#35522f", "#527340", "#8aa05a"], 0.9)}${crown(1490, 226, 80, 44, 220, 15, ["#2f4a2f", "#45653a", "#718a4a"], 0.9)}`), 1.5, 80],
  shade: [svg(1080, 226, 520, 360, (() => { const r = rng(9); return `<g fill="#7a6c49" filter="blur(1.1px)">${[...Array(1500)].map(() => { const x = 1090 + r() * 500, y = 236 + r() * 340; const d = ((x - 1370) / 250) ** 2 + ((y - 290) / (190 + (x - 1370) * 0.35)) ** 2; if (r() < d * d * 1.1) return ""; const l = 4 + r() * 8; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(l)}" ry="${f(l * 0.42)}" transform="rotate(${f(-60 + r() * 80)} ${f(x)} ${f(y)})"/>`; }).join("")}</g>`; })()), 0.75, 25],
  milestone: [svg(44, 676, 106, 136, milestone(92, 806, 1.02, "#d9702b", "तहसील", "8", "कि.मी.")), 2, 88],
};
const FILES = {
  "bicycle.svg": svg(680, 620, 220, 144, `<path d="M692 ${g + 8} h160 l44 18 h-150z" fill="#5d452a" opacity=".3"/>${cycle(722, g + 15, 0.86)}`),
  "strip.svg": svg(0, 0, 1680, 96, `${treeline(61, 11, 11, "#c0caaf", 1680)}<g transform="translate(960 56)" fill="#b3bfa6"><path d="M-8 0 l4 -42 M8 0 l-4 -42 M0 0 v-42" stroke="#b3bfa6" stroke-width="2"/><path d="M-13 -42 h26 v-12 q-13 -6 -26 0z"/></g>${treeline(70, 11, 15, "#8ea581", 1680)}<path d="M0 70 H1680 V96 H0z" fill="#d2ab4f"/><path d="M0 70 H1680 V77 H0z" fill="#a9ab5a"/>${[...Array(112)].map((_, i) => `<path d="M${i * 15} 77 L${f(i * 15 + (i * 15 - 840) * 0.12)} 96" stroke="#a57f2c" stroke-width="1.4" opacity=".55"/>`).join("")}`),
};

// ---- write them -------------------------------------------------------------

const root = resolve(import.meta.dirname, "../..");
const out = join(root, "frontend/public/art");
const tmp = mkdtempSync(join(tmpdir(), "art-"));
const fonts = join(root, "frontend/app/fonts");
const slim = (text) => text.replace(/(\d\.\d)\d+/g, "$1").replace(/<defs>.*?<\/defs>/, "").replace(/\s{2,}/g, " ");
for (const [name, body] of Object.entries(FILES)) writeFileSync(join(out, name), slim(body));

const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ["--allow-file-access-from-files"] });
for (const [name, [body, scale, quality]] of Object.entries(PIECES)) {
  const [w, h] = body.match(/width="(\d+)" height="(\d+)"/).slice(1).map(Number);
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  const html = join(tmp, `${name}.html`);
  writeFileSync(html, `<style>@font-face{font-family:"Anek Devanagari Variable";src:url("file://${fonts}/devanagari.woff2");font-weight:400 700}@font-face{font-family:"Anek Latin Variable";src:url("file://${fonts}/latin.woff2");font-weight:400 700}*{margin:0}svg{display:block}</style>${body}`);
  await page.goto(`file://${html}`);
  await page.evaluate(() => document.fonts.ready);
  const png = join(tmp, `${name}.png`);
  await page.screenshot({ path: png, omitBackground: true });
  execFileSync("python3", ["-c", "import sys; from PIL import Image; Image.open(sys.argv[1]).save(sys.argv[2], quality=int(sys.argv[3]), method=6)", png, join(out, `${name}.webp`), String(quality)]);
  await page.close();
}
await browser.close();

#!/usr/bin/env node
// 화면 코드에서 정하지 않은 색과 규격 밖의 값을 찾는다.
//   node check.mjs <파일이나 폴더>... [--allow "#0a84ff,#ff9500"]
// 틀린 것이 있으면 1로 끝난다. 일부러 둔 줄에는 design-ok: 까닭
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KINDS = new Set([".css", ".scss", ".less", ".html", ".htm", ".svg", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte"]);
const SKIP = new Set(["node_modules", "dist", "build", "out", "release", "coverage", ".git", ".next"]);
/** 이보다 크면 회색이 아니라 색이다. 애플 회색은 0.008 아래, zinc는 0.014 아래, 아이폰 파랑은 0.2 */
export const MAX_CHROMA = 0.015;
/** 정하지 않아도 되는 하나뿐인 색. --warn을 정하는 줄에서만 */
const WARN = new Set(["#e9152d", "#ff6165"]);
const FONT = new Set([28, 22, 17, 15, 13]);
const WEIGHT = new Set(["400", "500", "700", "bold"]);
const SMALL = new Set([0, 1, 2]);
const HUES = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const NAMES = `${HUES}|crimson|tomato|coral|salmon|gold|khaki|olive|navy|aqua|turquoise|magenta|maroon|brown|chocolate|tan|beige|ivory|orchid|plum|lavender|slateblue|royalblue|dodgerblue|steelblue|skyblue|lightblue|darkblue|limegreen|seagreen|forestgreen|darkgreen|lightgreen|darkred|firebrick|indianred|hotpink|deeppink|darkorange|rebeccapurple`;

const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
/** OKLCH의 채도. r, g, b는 0~1 */
export function chroma(r, g, b) {
  [r, g, b] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s);
}
const part = (v, of) => (v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v) / of);
function fromHsl(h, s, l) {
  const f = (n) => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
/** 한 줄에 적힌 색과 그 채도 */
export function* colors(line) {
  for (const [text, hex] of line.matchAll(/(?<![\w&/.-]|url\(["']?|href=["']|(?:\$|querySelector|querySelectorAll|closest|matches)\(["'`])#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w(-]|\s*[{>+~]|[.:[]|\s+[.#\w-]+\s*\{)/gi)) {
    const full = hex.length < 6 ? [...hex].map((c) => c + c).join("") : hex;
    // #123 같은 번호: 글자 없는 세 자리는 값 자리에 있을 때만 색으로 본다
    if (/^\d{3,4}$/.test(hex) && !new RegExp(`[:"'(,\\s]\\s*${text}\\s*[;"'),}]`).test(line)) continue;
    yield [text, chroma(...[0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255))];
  }
  for (const [text, kind, inside] of line.matchAll(/\b(rgba?|hsla?|oklch|lch|oklab|lab)\(([^()]*)\)/gi)) {
    const v = inside.split(/[\s,/]+/).filter(Boolean);
    if (v.length < 3 || v.slice(0, 3).some((x) => Number.isNaN(parseFloat(x)))) continue;
    const k = kind.toLowerCase();
    if (k.startsWith("rgb")) yield [text, chroma(...v.slice(0, 3).map((x) => part(x, 255)))];
    else if (k.startsWith("hsl")) yield [text, chroma(...fromHsl(((parseFloat(v[0]) % 360) + 360) % 360, part(v[1], 100), part(v[2], 100)))];
    else if (k === "oklch") yield [text, v[1].endsWith("%") ? parseFloat(v[1]) * 0.004 : parseFloat(v[1])];
    else if (k === "lch") yield [text, parseFloat(v[1]) / 300];
    else yield [text, Math.hypot(parseFloat(v[1]), parseFloat(v[2])) / (k === "lab" ? 300 : 1)];
  }
}

/** 한 파일의 글에서 [줄, 무엇, 까닭] */
export function check(text, allow = []) {
  const found = [];
  const ok = new Set(allow.map((a) => a.trim().toLowerCase()));
  text.split("\n").forEach((line, i) => {
    if (line.includes("design-ok:")) return;
    const add = (what, why) => found.push([i + 1, what, why]);
    for (const [c, much] of colors(line)) {
      if (much <= MAX_CHROMA || ok.has(c.toLowerCase())) continue;
      if (!WARN.has(c.toLowerCase())) add(c, "정하지 않은 색");
      else if (!/--(?:color-)?warn\s*:/.test(line)) add(c, "경고색은 값 대신 var(--warn)으로");
    }
    for (const [, , value] of line.matchAll(/\b(color|background|fill|stroke|border|outline|shadow|accent|caret|stop-color)[\w-]*["']?\s*[:=]\s*([^;{}]*)/gi))
      for (const [name] of value.matchAll(new RegExp(`(?<![\\w-.#$])(${NAMES})(?![\\w-(])`, "gi"))) if (!ok.has(name.toLowerCase())) add(name, "정하지 않은 색");
    for (const [c] of line.matchAll(new RegExp(`(?<![\\w-])(?:bg|text|border|ring|fill|stroke|from|via|to|shadow|outline|decoration|accent|caret|divide|placeholder)-(?:${HUES})-\\d{2,3}(?![\\w-])`, "g"))) add(c, "정하지 않은 색 (Tailwind)");
    for (const [e] of line.matchAll(/\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/gu)) add(e, "이모지는 색이 있는 그림이다. 선 아이콘이나 글로");
    for (const [g] of line.matchAll(/\b(?:linear|radial|conic)-gradient\(|\bbg-(?:gradient|linear|radial|conic)-[\w-]+/g)) add(g, "그라데이션");
    for (const [, prop, value] of line.matchAll(/(?<![\w-])((?:margin|padding|gap|row-gap|column-gap)(?:-\w+)*)\s*:\s*([^;{}"]*)/g))
      for (const [px, n] of value.matchAll(/(?<![\w.-])-?(\d*\.?\d+)px/g)) if (!SMALL.has(+n) && +n % 4) add(`${prop}: ${px}`, "간격은 4의 배수");
    const size = (all, n, unit) => { if (!FONT.has(unit === "rem" ? +n * 16 : +n)) add(all, "글자 크기는 28, 22, 17, 15, 13"); };
    const weight = (all, w) => { if (!WEIGHT.has(w)) add(all, "굵기는 700(제목), 500(단추, 이름표), 400"); };
    for (const [all, n, unit] of line.matchAll(/(?<![\w-])font-?size["']?\s*:\s*["']?(\d*\.?\d+)(px|rem|(?=\s*[,}]))/gi)) size(all, n, unit);
    for (const [all, w] of line.matchAll(/(?<![\w-])font-?weight["']?\s*:\s*["']?(\d{3}|bold)\b/gi)) weight(all, w);
    for (const [, value] of line.matchAll(/(?<![\w-])font\s*:\s*([^;{}"]*)/g)) {
      const [all, w, n, unit] = /^(?:(\d{3}|bold)\s+)?(\d*\.?\d+)(px|rem)/.exec(value) ?? [];
      if (all) { size(all, n, unit); if (w) weight(all, w); }
    }
    for (const [c] of line.matchAll(/(?<![\w-])font-(?:thin|extralight|light|semibold|extrabold|black)(?![\w-])/g)) add(c, "굵기는 700(제목), 500(단추, 이름표), 400 (Tailwind)");
    for (const [all, v] of line.matchAll(/(?<![\w-])letter-?spacing["']?\s*:\s*["']?(-?\d*\.?\d+)/gi)) if (+v) add(all, "자간은 건드리지 않는다");
  });
  return found;
}

function* files(path) {
  if (!statSync(path).isDirectory()) return yield path;
  for (const e of readdirSync(path, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = join(path, e.name);
    if (e.isDirectory()) yield* files(p);
    else if (KINDS.has(extname(e.name)) && !/\.(test|spec|min)\./.test(e.name)) yield p;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--allow");
  const allow = at < 0 ? [] : (args.splice(at, 2)[1] ?? "").split(",");
  if (!args.length) { console.error('node check.mjs <파일이나 폴더>... [--allow "#0a84ff"]'); process.exit(2); }
  let bad = 0, seen = 0;
  for (const path of args) for (const file of files(path)) {
    seen++;
    for (const [line, what, why] of check(readFileSync(file, "utf8"), allow)) { bad++; console.log(`${file}:${line}  ${what}  ${why}`); }
  }
  console.log(`파일 ${seen}개, 고칠 것 ${bad}개`);
  process.exit(bad || !seen ? 1 : 0);
}

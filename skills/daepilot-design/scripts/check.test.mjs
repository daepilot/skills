import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { check } from "./check.mjs";

const what = (text, allow) => check(text, allow).map(([, w]) => w);
const tokens = readFileSync(new URL("../assets/tokens.css", import.meta.url), "utf8");

test("catches colors", () => {
  for (const bad of ["color: #0a84ff;", "fill: #f00", "background: rgb(255 59 48)", "background: rgba(0,122,255,.1)", "color: hsl(210 100% 50%)", "color: oklch(0.6 0.2 250)", "border: 1px solid tomato;", '<b style="color:red">', "className=\"bg-blue-500\"", "{ color: 'green' }", "#fdf6e3;", "Done ✅", "a { color: #add }", "color: #900;", "border: 1px solid #900;", "fill=\"#900\"", "box-shadow: inset 0 1px #900; // a line", "a{color:#fdd}", "#1e293b;"])
    assert.equal(what(bad).length, 1, bad);
});
test("leaves grays alone", () => {
  for (const ok of ["color: #1c1c1e;", "#f5f5f7", "#71717a", "rgb(0 0 0 / 0.08)", "background: rgba(255,255,255,.08)", "hsl(0 0% 50%)", "white", "bg-zinc-900", "Fix: issue #123 again", "Fixed a bug (#123)", "see #123, then", "/* outline: gold standard */", "x(); // was color: #0a84ff;", "&#8217;", "https://a.b/#fade", "const hundred = 'red wine'", "url(#facade)", '<a href="#decade">', "this.#add(x)", '$("#add")', "document.querySelector('#decade')", "#add { gap: 4px }", "#add:hover { gap: 4px }", "#face .btn { gap: 4px }", "#add(x) {"])
    assert.deepEqual(what(ok), [], ok);
});
test("leaves chosen colors and lines with a reason alone", () => {
  assert.deepEqual(what("color: #0A84FF;", ["#0a84ff"]), []);
  assert.deepEqual(what("color: #0a84ff; /* design-ok: the user's logo */"), []);
  assert.equal(what("color: #ff3b30;", ["#0a84ff"]).length, 1);
});
test("allows a state color only on the line that defines it", () => {
  assert.deepEqual(what("--warn: light-dark(#e9152d, #ff6165);"), []);
  assert.deepEqual(what("color: var(--warn);"), []);
  assert.equal(what("color: #e9152d;").length, 1);
  assert.equal(what("--warn: #ff9500;").length, 1);
  for (const [name, light, dark] of [["ok", "#008932", "#4ad968"], ["caution", "#ff8d28", "#ff9230"], ["info", "#1e6ef4", "#5cb8ff"]]) {
    assert.deepEqual(what(`--${name}: light-dark(${light}, ${dark});`), []);
    assert.deepEqual(what(`background: var(--${name});`), []);
    assert.equal(what(`background: ${light};`).length, 1);
    assert.equal(what(`--warn: ${dark};`).length, 1);
  }
});
test("catches values outside the spec", () => {
  assert.deepEqual(what("a { padding: 13px 16px; margin-top: 24px; gap: 2px }"), ["padding: 13px"]);
  assert.equal(what("font-size: 14px; font-weight: 600").length, 2);
  assert.deepEqual(what("font-size: 0.9375rem; font-weight: 500; letter-spacing: 0; font: var(--t-body); font: inherit"), []);
  for (const bad of ["font: 600 15px/22px x", "font: 0.875rem/1.5 x", "{ fontWeight: 600 }", "{ fontSize: 14 }", "{ fontSize: '0.875rem' }", 'class="font-semibold"', "letter-spacing: -0.02em", "letterSpacing: '0.1em'"]) assert.equal(what(bad).length, 1, bad);
  for (const ok of ["font: 700 1.75rem/2.375rem var(--font)", "font: 500 15px/22px x", "{ fontSize: 15, fontWeight: 500 }", 'class="font-medium font-bold"']) assert.deepEqual(what(ok), [], ok);
  assert.equal(what("background: linear-gradient(#fff, #eee)").length, 1);
});

// Contrast between tokens
const value = (name, dark) => {
  const v = new RegExp(`--${name}: (.*?);`).exec(tokens)[1];
  const to = /^var\(--([\w-]+)\)$/.exec(v);
  return to ? value(to[1], dark) : /light-dark\((#\w+), (#\w+)\)/.exec(v)[dark ? 2 : 1];
};
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const dark of [false, true]) test(`is readable (${dark ? "dark" : "light"})`, () => {
  const at = (f, b, least) => { const c = contrast(value(f, dark), value(b, dark)); assert.ok(c >= least, `${f} / ${b}: ${c.toFixed(2)}`); };
  for (const b of ["bg", "card", "raised", "fill", "fill-press", "over-fill"]) at("text", b, 4.5);
  for (const b of ["bg", "card", "raised"]) at("text-2", b, 4.5);
  for (const b of ["bg", "card", "raised"]) at("edge", b, 3);
  at("on-solid", "solid", 4.5);
  for (const b of ["card", "raised"]) at("warn", b, 4.5);
  for (const b of ["bg", "fill"]) at("warn", b, 3);
  at("on-warn", "warn", 4.5);
  for (const s of ["ok", "info"]) for (const b of ["bg", "card", "raised", "fill"]) at(s, b, 3);
  at("caution", "card", 2.2); // faint on white, so it is always next to words
  for (const s of ["ok", "info"]) at(`on-${s}`, s, 4.5);
  for (const c of ["chart-1", "chart-2"]) at(c, "card", 3);
});

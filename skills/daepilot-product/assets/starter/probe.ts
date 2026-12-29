// Before any screen: does the core work with the real AI and real material? npm run probe -- <text file or folder> [id of an agent]
import { readFileSync } from "node:fs";
import { app } from "./app.ts";
import { grants, run, takes, way } from "./job.ts";
import { back, onboard, watch } from "./onboard.ts";
import { say, type Step } from "./steps.ts";

const [path, chosen] = process.argv.slice(2);
if (!path) throw new Error(`Which ${takes === "text" ? "text file" : "folder"}? npm run probe -- <path>`);
const given = takes === "text" ? readFileSync(path, "utf8") : path;

function show(step: Step) {
  const { title, note = "", link } = say(step, app);
  console.log(`[${title}] ${note} ${link?.href ?? ""}`);
  if (step.at === "loose") console.log(step.agents.map((a) => `  npm run probe -- ${path} ${a.id}`).join("\n"));
}

console.log(`${app.sends}.`);
const made = await onboard({ app: app.id, name: app.name, grants }, way, show, chosen);
const { daepilot } = made;
try {
  const step = daepilot ? await watch(daepilot, way, made.step, show, new AbortController().signal) : made.step;
  if (daepilot && step.at === "ready") {
    const from = Date.now();
    const { items, unread = [] } = await run(daepilot, given, step.use);
    for (const { what, file, quote, doubt } of items) console.log(`${doubt ? `? (${doubt})` : "-"} ${what}\n    ${file ? `${file}: ` : ""}${quote}`);
    if (unread.length) console.log(`\nFiles not read, ${unread.length}: ${unread.slice(0, 20).join(", ")}`);
    console.log(`\n${items.length} found, ${items.filter((i) => i.doubt).length} doubtful, ${Math.round((Date.now() - from) / 1000)} s`);
  } else process.exitCode = 1;
} catch (error) {
  const again = back(error);
  if (!again) throw error;
  show(again);
  process.exitCode = 1;
} finally {
  await daepilot?.close();
}

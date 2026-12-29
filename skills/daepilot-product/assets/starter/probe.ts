// 화면을 만들기 전에, 진짜 AI와 진짜 자료로 핵심이 되는지 본다: npm run probe -- <글 파일이나 폴더> [AI의 id]
import { readFileSync } from "node:fs";
import { app } from "./app.ts";
import { grants, run, takes, way } from "./job.ts";
import { back, onboard, watch } from "./onboard.ts";
import { say, type Step } from "./steps.ts";

const [path, chosen] = process.argv.slice(2);
if (!path) throw new Error(`${takes === "text" ? "글 파일을" : "폴더를"} 알려 주세요: npm run probe -- <경로>`);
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
    if (unread.length) console.log(`\n읽지 않은 파일 ${unread.length}개: ${unread.slice(0, 20).join(", ")}`);
    console.log(`\n${items.length}개, 의심스러운 것 ${items.filter((i) => i.doubt).length}개, ${Math.round((Date.now() - from) / 1000)}초`);
  } else process.exitCode = 1;
} catch (error) {
  const again = back(error);
  if (!again) throw error;
  show(again);
  process.exitCode = 1;
} finally {
  await daepilot?.close();
}

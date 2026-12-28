// 화면을 만들기 전에, 진짜 AI와 진짜 자료로 핵심이 되는지 본다: npm run probe -- <폴더> [AI의 id]
import { app } from "./app.ts";
import { run } from "./job.ts";
import { back, onboard, watch } from "./onboard.ts";
import { say, type Step } from "./steps.ts";

const [folder, chosen] = process.argv.slice(2);
if (!folder) throw new Error("폴더를 알려 주세요: npm run probe -- <폴더>");

function show(step: Step) {
  const { title, note = "", link } = say(step, app);
  console.log(`[${title}] ${note} ${link?.href ?? ""}`);
  if (step.at === "loose") console.log(step.agents.map((a) => `  npm run probe -- ${folder} ${a.id}`).join("\n"));
}

console.log(`${app.sends}. 에이전트 사용량도 차감돼요.`);
const made = await onboard({ app: app.id, name: app.name, grants: ["run", "folder"] }, "readOnly", show, chosen);
const { daepilot } = made;
try {
  const step = daepilot ? await watch(daepilot, "readOnly", made.step, show, new AbortController().signal) : made.step;
  if (daepilot && step.at === "ready") {
    const from = Date.now();
    const { good, doubtful, unread } = await run(daepilot, folder, step.use);
    for (const { what, file, quote } of good) console.log(`- ${what}\n    ${file}: ${quote}`);
    if (doubtful.length) console.log(`\n근거를 원문에서 못 찾은 것 ${doubtful.length}개`);
    for (const { what, file, quote } of doubtful) console.log(`? ${what}\n    ${file}: ${quote}`);
    if (unread.length) console.log(`\n읽지 않은 파일 ${unread.length}개: ${unread.slice(0, 20).join(", ")}`);
    console.log(`\n${good.length + doubtful.length}개, ${Math.round((Date.now() - from) / 1000)}초`);
  } else process.exitCode = 1;
} catch (error) {
  const again = back(error);
  if (!again) throw error;
  show(again);
  process.exitCode = 1;
} finally {
  await daepilot?.close();
}

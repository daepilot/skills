// 진짜 앱 창 + 진짜 daepilot 데몬 + 각본대로 답하는 AI로 연결의 자리를 눌러 본다. 한도를 쓰지 않는다: npm run desktop:check
// 묶은 것도 보려면(리눅스): node desktop/build.mjs linux && node desktop/check.mjs packed. 앱에 넣은 daepilot이 스스로 설치되는지까지 본다.
// 화면이 없는 리눅스면 앞에 xvfb-run -a. 답의 모양을 바꾸면 done도 바꾼다.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startTestDaemon } from "@daepilot/sdk/testing";
import { _electron } from "playwright-core";
import { app as info } from "../app.ts";
import { takes } from "../job.ts";

const root = join(import.meta.dirname, "..");
const packed = process.argv.includes("packed");
const program = packed ? join(root, "release/linux-unpacked", info.id) : createRequire(import.meta.url)("electron");
const memo = mkdtempSync(join(tmpdir(), "memo-"));
const line = "견적서는 금요일까지 보내기로 함";
writeFileSync(join(memo, "1202.md"), `${line}\n`);
const item = { quote: line, what: "견적서 보내기" };
const done = () => (takes === "text" ? { items: [item] } : { read: ["1202.md"], items: [{ file: "1202.md", ...item }] });
let bad = 0;

async function go(name, options, steps) {
  const daemon = await startTestDaemon({ agent: done, installed: !packed, ...options });
  const data = mkdtempSync(join(tmpdir(), "app-"));
  const args = [...(packed ? [] : [join(root, "build")]), `--user-data-dir=${data}`, ...(process.getuid?.() === 0 ? ["--no-sandbox"] : [])];
  const app = await _electron.launch({ executablePath: program, args });
  try {
    const page = await app.firstWindow();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const pick = (path) => app.evaluate(({ dialog }, path) => void (dialog.showOpenDialog = async () => ({ canceled: !path, filePaths: path ? [path] : [] })), path);
    await pick(memo);
    const see = (text) => page.getByRole("heading", { name: text }).waitFor();
    const press = (text) => page.getByRole("button", { name: text }).click();
    const result = async (text = line) => {
      if (takes === "text") {
        await page.getByRole("textbox").fill(text);
        await press("할 일 찾기");
      }
      await page.getByText("견적서 보내기").waitFor();
    };
    await see(`${info.name} 시작하기`);
    await steps({ app, page, daemon, pick, see, press, result });
    if (errors.length) throw new Error(errors.join("\n"));
    console.log("ok  ", name);
  } catch (error) {
    bad++;
    console.log("FAIL", name, error.message);
  } finally {
    await app.close();
    await daemon.close();
    rmSync(data, { recursive: true, force: true });
  }
}
const begin = "daepilot으로 계속하기";

await go("누르기 전에는 묻지 않고, 끝은 첫 결과", {}, async ({ page, daemon, see, press, result }) => {
  await page.waitForTimeout(300);
  if (daemon.asked.length) throw new Error("누르기 전에 물었다");
  daemon.consent = "wait";
  await press(begin);
  await see("허락 창에서");
  daemon.consent = "allow";
  await result();
});
await go("그만두면 처음으로", {}, async ({ daemon, see, press }) => {
  daemon.consent = "wait";
  await press(begin);
  await see("허락 창에서");
  await press("취소");
  await see(`${info.name} 시작하기`);
});
await go("거절하고 다시", {}, async ({ daemon, see, press, result }) => {
  daemon.consent = "deny";
  await press(begin);
  await see("연결하지 않았어요");
  daemon.consent = "allow";
  await press("다시 시도");
  await result();
});
if (takes === "text") await go("실패해도 글이 남고, 다시 누르면 된다", {}, async ({ page, daemon, press, result }) => {
  daemon.agent = () => "틀린 답";
  await press(begin);
  await page.getByRole("textbox").fill(line);
  await press("할 일 찾기");
  await page.getByText("멈췄어요").waitFor();
  if ((await page.getByRole("textbox").inputValue()) !== line) throw new Error("글이 사라졌다");
  daemon.agent = done;
  await result();
});
else await go("폴더를 안 고르면 처음으로, 다시 하면 된다", {}, async ({ pick, page, see, press, result }) => {
  await pick("");
  await press(begin);
  await page.waitForTimeout(1500);
  await see(`${info.name} 시작하기`);
  await pick(memo);
  await press(begin);
  await result();
});
await go("AI가 없으면 설치 안내를 브라우저로 연다", { agents: [] }, async ({ app, page, see, press }) => {
  await app.evaluate(({ shell }) => void (shell.openExternal = async (url) => void (globalThis.opened = url)));
  await press(begin);
  await see("Claude Code가 필요");
  await page.getByRole("link", { name: "설치 안내 보기" }).click();
  await page.waitForTimeout(300);
  const opened = await app.evaluate(() => globalThis.opened);
  if (!opened?.startsWith("https://code.claude.com/")) throw new Error(`연 주소: ${opened}`);
});
await go("로그인이 안 됐으면 안내한다", { loggedIn: false }, async ({ see, press }) => {
  await press(begin);
  await see("터미널에서 로그인");
});
rmSync(memo, { recursive: true, force: true });
console.log(bad ? `${bad}개 실패` : "모두 통과");
process.exit(bad ? 1 : 0);

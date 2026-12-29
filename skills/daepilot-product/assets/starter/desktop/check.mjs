// Clicks through the steps of connecting in the real window, with the real daemon and a scripted agent. Uses nothing of the plan: npm run desktop:check
// To check the packed app too (Linux): node desktop/build.mjs linux && node desktop/check.mjs packed. That also shows whether the daepilot inside the app installs itself.
// On Linux without a screen put xvfb-run -a in front. If you change the shape of the answer, change `done` too.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startTestDaemon } from "@daepilot/sdk/testing";
import { _electron } from "playwright-core";
import { app as info } from "../app.ts";
import { takes } from "../job.ts";
import { words } from "../steps.ts";

const root = join(import.meta.dirname, "..");
const packed = process.argv.includes("packed");
const program = packed ? join(root, "release/linux-unpacked", info.id) : createRequire(import.meta.url)("electron");
const memo = mkdtempSync(join(tmpdir(), "memo-"));
const w = words(info);
const line = "Agreed to send the quote by Friday";
writeFileSync(join(memo, "1202.md"), `${line}\n`);
const item = { quote: line, what: "Send the quote" };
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
        await press("Find to-dos");
      }
      await page.getByText("Send the quote").waitFor();
    };
    await see(w.intro(info.name));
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
const begin = w.go;

await go("asks nothing before the press, and ends with the first result", {}, async ({ page, daemon, see, press, result }) => {
  await page.waitForTimeout(300);
  if (daemon.asked.length) throw new Error("asked before the press");
  daemon.consent = "wait";
  await press(begin);
  await see(w.asking);
  daemon.consent = "allow";
  await result();
});
await go("leaving goes back to the start", {}, async ({ daemon, see, press }) => {
  daemon.consent = "wait";
  await press(begin);
  await see(w.asking);
  await press(w.cancel);
  await see(w.intro(info.name));
});
await go("a no, then again", {}, async ({ daemon, see, press, result }) => {
  daemon.consent = "deny";
  await press(begin);
  await see(w.denied);
  daemon.consent = "allow";
  await press(w.retry);
  await result();
});
if (takes === "text") await go("after a failure the text is still there, and pressing again works", {}, async ({ page, daemon, press, result }) => {
  daemon.agent = () => "not what the schema says";
  await press(begin);
  await page.getByRole("textbox").fill(line);
  await press("Find to-dos");
  await page.getByText("It stopped").waitFor();
  if ((await page.getByRole("textbox").inputValue()) !== line) throw new Error("the text is gone");
  daemon.agent = done;
  await result();
});
else await go("without a folder back to the start, and again works", {}, async ({ pick, page, see, press, result }) => {
  await pick("");
  await press(begin);
  await page.waitForTimeout(1500);
  await see(w.intro(info.name));
  await pick(memo);
  await press(begin);
  await result();
});
await go("without an agent it opens the install guide in the browser", { agents: [] }, async ({ app, page, see, press }) => {
  await app.evaluate(({ shell }) => void (shell.openExternal = async (url) => void (globalThis.opened = url)));
  await press(begin);
  await see(w.install);
  await page.getByRole("link", { name: w.guide }).click();
  await page.waitForTimeout(300);
  const opened = await app.evaluate(() => globalThis.opened);
  if (!opened?.startsWith("https://code.claude.com/")) throw new Error(`opened: ${opened}`);
});
await go("not logged in: says what to do", { loggedIn: false }, async ({ see, press }) => {
  await press(begin);
  await see(w.login);
});
rmSync(memo, { recursive: true, force: true });
console.log(bad ? `${bad} failed` : "all passed");
process.exit(bad ? 1 : 0);

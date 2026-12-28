import { app } from "./app.ts";
import type { ConnectScreen } from "./connect-screen.ts";
import "./connect-screen.ts";
import type { run } from "./job.ts";
import type { Step } from "./steps.ts";

type Line = { step?: Step; result?: Awaited<ReturnType<typeof run>>; problem?: string };
const screen = document.querySelector<ConnectScreen>("daepilot-connect")!;
const main = document.querySelector("main")!;
let stop = new AbortController();

document.title = app.name;
screen.app = app;
screen.addEventListener("connect", (event) => void start((event as CustomEvent<{ chosen?: string }>).detail.chosen));
screen.addEventListener("cancel", () => stop.abort());

async function start(chosen = "") {
  stop.abort(); // 지켜보던 것이 있으면 그만두고 새로
  const mine = (stop = new AbortController());
  try {
    const response = await fetch("/start", { method: "POST", body: chosen, signal: mine.signal });
    let rest = "";
    for await (const piece of response.body!.pipeThrough(new TextDecoderStream()) as unknown as AsyncIterable<string>) {
      const lines = (rest + piece).split("\n");
      rest = lines.pop()!;
      for (const line of lines) show(JSON.parse(line) as Line);
    }
  } catch (error) {
    if (mine !== stop) return; // 새로 시작했다
    show({ step: mine.signal.aborted ? { at: "intro" } : { at: "failed", message: String(error) } });
  }
}

function show({ step, result, problem }: Line) {
  if (step) screen.step = step;
  const working = step?.at === "ready";
  screen.hidden = working || !step;
  main.hidden = !screen.hidden;
  if (working) main.textContent = "AI가 읽고 있어요.";
  if (problem) main.textContent = `멈췄어요. ${problem}`;
  if (result) {
    const list = document.createElement("ul");
    for (const { what, file, quote } of result.good) list.append(Object.assign(document.createElement("li"), { textContent: `${what} (${file}: ${quote})` }));
    main.replaceChildren(result.good.length ? list : "안 끝난 일을 찾지 못했어요.");
    if (result.doubtful.length) main.append(`근거를 원문에서 못 찾아 뺀 것 ${result.doubtful.length}개`);
  }
}

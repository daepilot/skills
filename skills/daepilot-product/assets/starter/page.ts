import { app } from "./app.ts";
import type { ConnectScreen } from "./connect-screen.ts";
import "./connect-screen.ts";
import type { Bridge, Line } from "./session.ts";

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
    await ask(chosen, mine.signal, (line) => mine === stop && show(line));
  } catch (error) {
    if (mine !== stop) return; // 새로 시작했다
    show({ step: mine.signal.aborted ? { at: "intro" } : { at: "failed", message: String(error) } });
  }
}

/** 데스크톱이면 desktop/main.ts가, 브라우저면 serve.ts가 같은 것을 보내 준다 */
async function ask(chosen: string, signal: AbortSignal, show: (line: Line) => void) {
  const { desktop } = globalThis as { desktop?: Bridge };
  if (desktop) {
    signal.addEventListener("abort", desktop.stop);
    await desktop.start(chosen, show);
    return signal.throwIfAborted();
  }
  const response = await fetch("/start", { method: "POST", body: chosen, signal });
  let rest = "";
  for await (const piece of response.body!.pipeThrough(new TextDecoderStream()) as unknown as AsyncIterable<string>) {
    const lines = (rest + piece).split("\n");
    rest = lines.pop()!;
    for (const line of lines) show(JSON.parse(line) as Line);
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

import { app } from "./app.ts";
import type { ConnectScreen } from "./connect-screen.ts";
import "./connect-screen.ts";
import type { Bridge, Line } from "./session.ts";

const screen = document.querySelector<ConnectScreen>("daepilot-connect")!;
const main = document.querySelector("main")!;
const form = main.querySelector("form")!;
const out = main.querySelector("section")!;
const { desktop } = globalThis as { desktop?: Bridge };
let stop = new AbortController();

document.title = app.name;
screen.app = app;
screen.addEventListener("connect", (event) => void start((event as CustomEvent<{ chosen?: string }>).detail.chosen));
screen.addEventListener("cancel", () => stop.abort());
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = form.querySelector("textarea")!.value;
  if (desktop) desktop.give(text);
  else void fetch("/give", { method: "POST", body: text });
});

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

function show({ step, ask, busy, result, problem }: Line) {
  if (step) screen.step = step;
  screen.hidden = !step || step.at === "ready";
  main.hidden = !screen.hidden;
  if (step) out.replaceChildren();
  if (ask) form.hidden = false;
  form.querySelector("button")!.disabled = !ask;
  if (busy) out.textContent = "AI가 읽고 있어요.";
  if (problem) out.textContent = `멈췄어요. ${problem}`;
  if (result) {
    // 못 믿을 것과 빠뜨린 것도 숨기지 않는다. 안 보이면 다 읽고 다 맞은 줄 안다
    const list = document.createElement("ul");
    for (const { what, file, quote, doubt } of result.items) list.append(line("li", `${doubt ? `[${doubt}] ` : ""}${what} (${file ? `${file}: ` : ""}${quote})`));
    out.replaceChildren(result.items.length ? list : "안 끝난 일을 찾지 못했어요.");
    const { unread = [] } = result;
    if (!unread.length) return;
    const box = document.createElement("details");
    box.append(line("summary", `읽지 않은 파일 ${unread.length}개`), ...unread.map((file) => line("p", file)));
    out.append(box);
  }
}

const line = (tag: string, textContent: string) => Object.assign(document.createElement(tag), { textContent });

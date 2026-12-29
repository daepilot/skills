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
  stop.abort(); // ends the one that is still watching, if any
  const mine = (stop = new AbortController());
  try {
    await ask(chosen, mine.signal, (line) => mine === stop && show(line));
  } catch (error) {
    if (mine !== stop) return; // a newer one has begun
    show({ step: mine.signal.aborted ? { at: "intro" } : { at: "failed", message: String(error) } });
  }
}

/** desktop/main.ts on the desktop and serve.ts in a browser send the same */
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
  if (busy) out.textContent = "The AI is reading.";
  if (problem) out.textContent = `It stopped. ${problem}`;
  if (result) {
    // Don't hide what is doubtful or was left out, or people take it that everything was read and is right
    const list = document.createElement("ul");
    for (const { what, file, quote, doubt } of result.items) list.append(line("li", `${doubt ? `[${doubt}] ` : ""}${what} (${file ? `${file}: ` : ""}${quote})`));
    out.replaceChildren(result.items.length ? list : "Nothing left to do was found.");
    const { unread = [] } = result;
    if (!unread.length) return;
    const box = document.createElement("details");
    box.append(line("summary", `Files not read: ${unread.length}`), ...unread.map((file) => line("p", file)));
    out.append(box);
  }
}

const line = (tag: string, textContent: string) => Object.assign(document.createElement(tag), { textContent });

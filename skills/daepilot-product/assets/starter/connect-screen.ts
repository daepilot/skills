// <daepilot-connect>: the connect screen that every daepilot app shares. The look of the app doesn't mix with it. Use it unchanged.
//   el.app = app; el.step = step;
//   el.addEventListener("connect", (e) => …)   Continue, Check again. e.detail.chosen: the id of the agent they picked
//   el.addEventListener("cancel", …)           leaves while the consent dialog is still up
import type { App } from "./app.ts";
import { say, waits, words, type Step } from "./steps.ts";

// The values are those of tokens.css in the daepilot-design skill. They stand here, not taken from the app, because the screen is the same in every app. The card has no outline, so the page behind it must be one step darker
const css = `
:host { --page: #fff; --text: #1c1c1e; --quiet: #6c6c70; --fill: #e5e5ea; --press: #d1d1d6;
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;
  box-sizing: border-box; width: 100%; max-width: 22.5rem; min-height: 17rem; padding: 40px 32px; border-radius: 12px;
  color: var(--text); background: var(--page); font: 0.9375rem/1.375rem "Pretendard Variable", Pretendard, -apple-system, "Segoe UI", "Malgun Gothic", system-ui, sans-serif; text-align: center; word-break: keep-all; overflow-wrap: anywhere; }
@media (prefers-color-scheme: dark) { :host { --page: #18181b; --text: #f5f5f7; --quiet: #aeaeb2; --fill: #3a3a3c; --press: #48484a; } }
:host([hidden]) { display: none; }
* { box-sizing: border-box; margin: 0; padding: 0; }
.mark, .note { color: var(--quiet); font-size: 0.8125rem; line-height: 1.125rem; }
h2 { margin-top: 8px; font-size: 1.0625rem; font-weight: 700; line-height: 1.5rem; }
.do { display: flex; flex-direction: column; gap: 8px; width: 100%; margin-top: 28px; }
button, a { height: 44px; padding: 0 16px; border: 1px solid transparent; border-radius: 8px; background: var(--fill); color: inherit; font: inherit; font-weight: 500; cursor: pointer; }
a { line-height: 42px; text-decoration: none; }
button:hover { background: var(--press); }
.main { background: var(--text); color: var(--page); }
.main:hover { background: var(--text); opacity: 0.88; }
button.plain { background: none; color: var(--quiet); }
:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
.note { margin-top: 16px; }
.note:empty, [hidden] { display: none !important; }
.wait { position: absolute; top: 0; left: 0; width: 40%; height: 2px; background: var(--text); animation: go 1.4s ease-in-out infinite; }
@keyframes go { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
@media (prefers-reduced-motion: reduce) { .wait { width: 100%; animation: none; } }
`;

function make(tag: string, text = "", name = ""): HTMLElement {
  const el = document.createElement(tag);
  el.textContent = text;
  if (name) el.className = name;
  return el;
}

export class ConnectScreen extends HTMLElement {
  #app: App | undefined;
  #step: Step = { at: "intro" };
  // The title must stay the same element, or screen readers don't announce the change
  #title = make("h2");
  #mark = make("p", "daepilot", "mark");
  #note = make("p", "", "note");
  #wait = make("div", "", "wait");
  #buttons = make("div", "", "do");

  constructor() {
    super();
    const said = make("div");
    said.setAttribute("role", "status");
    said.append(this.#title);
    this.attachShadow({ mode: "open" }).append(make("style", css), this.#wait, this.#mark, said, this.#buttons, this.#note);
  }
  set app(app: App) {
    this.#app = app;
    this.#draw();
  }
  set step(step: Step) {
    this.#step = step;
    this.#draw();
  }

  #draw() {
    if (!this.#app) return;
    const step = this.#step;
    const { title, note = "", button, link } = say(step, this.#app);
    this.#title.textContent = title;
    this.#note.textContent = note;
    this.#mark.hidden = step.at === "intro"; // the button already says it
    this.#wait.hidden = step.at !== "connecting" && step.at !== "asking" && !waits(step);
    this.#buttons.replaceChildren();
    if (button) this.#add(button, "main", "connect");
    if (link) {
      const a = make("a", link.text, "main") as HTMLAnchorElement;
      Object.assign(a, { href: link.href, target: "_blank", rel: "noreferrer" });
      this.#buttons.append(a);
    }
    if (step.at === "loose") for (const { id, name } of step.agents) this.#add(name, "", "connect", id);
    if (waits(step)) this.#add(words(this.#app).again, "plain", "connect");
    if (step.at === "asking") this.#add(words(this.#app).cancel, "plain", "cancel");
    this.#buttons.hidden = !this.#buttons.childElementCount;
  }

  #add(text: string, look: string, event: string, chosen?: string) {
    const button = make("button", text, look);
    button.onclick = () => {
      // a double click counts once
      for (const b of this.#buttons.querySelectorAll("button")) b.disabled = true;
      this.dispatchEvent(new CustomEvent(event, { detail: { chosen } }));
    };
    this.#buttons.append(button);
  }
}
customElements.define("daepilot-connect", ConnectScreen);

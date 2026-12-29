// From connecting to the first result. Shared by the browser (serve.ts) and the desktop (desktop/main.ts).
import type { Daepilot } from "@daepilot/sdk";
import { app } from "./app.ts";
import { grants, run, takes, way, type Answer } from "./job.ts";
import { back, onboard, watch } from "./onboard.ts";
import type { Step } from "./steps.ts";

/** What goes to the screen, one at a time as it happens. Plain JSON */
export type Line = { step?: Step; /** ready for a text */ ask?: true; busy?: true; result?: Answer; problem?: string };
/** What the desktop window gets. desktop/preload.ts makes it, page.ts uses it */
export interface Bridge {
  /** Returns when it is over. A new call ends the one before */
  start(chosen: string, show: (line: Line) => void): Promise<void>;
  give(text: string): void;
  stop(): void;
}
let daepilot: Daepilot | undefined;

/** input: called once connected; gives a text or the path of a folder, or undefined if the user gave none. program: the path of the daepilot that the app brings */
export async function start(chosen: string, input: (signal: AbortSignal) => Promise<string | undefined>, send: (line: Line) => void, signal: AbortSignal, program?: string) {
  try {
    await close();
    const show = (step: Step) => send({ step });
    const made = await onboard({ app: app.id, name: app.name, grants, signal, program }, way, show, chosen || undefined);
    daepilot = made.daepilot;
    if (!daepilot) return;
    const step = await watch(daepilot, way, made.step, show, signal);
    if (step.at !== "ready") return;
    // connecting ends with the first result
    do {
      if (takes === "text") send({ ask: true });
      const given = await input(signal);
      if (!given) return show({ at: "intro" });
      send({ busy: true });
      try {
        send({ result: await run(daepilot, given, step.use, signal) });
      } catch (error) {
        if (takes === "folder" || back(error)) throw error;
        send({ problem: message(error) }); // the text is still there, so they can press again
      }
    } while (takes === "text"); // any number of texts over one connection
  } catch (error) {
    const step = back(error);
    send(step ? { step } : { problem: message(error) });
  }
}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

export async function close() {
  const old = daepilot;
  daepilot = undefined;
  await old?.close();
}

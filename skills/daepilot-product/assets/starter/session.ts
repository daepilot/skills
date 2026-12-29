// 연결부터 첫 결과까지. 브라우저(serve.ts)와 데스크톱(desktop/main.ts)이 같이 쓴다.
import type { Daepilot } from "@daepilot/sdk";
import { app } from "./app.ts";
import { grants, run, takes, way, type Answer } from "./job.ts";
import { back, onboard, watch } from "./onboard.ts";
import type { Step } from "./steps.ts";

/** 화면으로 되는 대로 하나씩 보내는 것. 그대로 JSON이 된다 */
export type Line = { step?: Step; /** 글을 받을 차례 */ ask?: true; busy?: true; result?: Answer; problem?: string };
/** 데스크톱 창에 열어 주는 것. desktop/preload.ts가 만들고 page.ts가 쓴다 */
export interface Bridge {
  /** 끝나면 돌아온다. 새로 부르면 앞의 것은 그만둔다 */
  start(chosen: string, show: (line: Line) => void): Promise<void>;
  give(text: string): void;
  stop(): void;
}
let daepilot: Daepilot | undefined;

/** input: 연결된 다음에 부른다. 글이나 폴더의 경로를 준다. 안 주면 undefined. program: 앱에 넣어 둔 daepilot의 경로 */
export async function start(chosen: string, input: (signal: AbortSignal) => Promise<string | undefined>, send: (line: Line) => void, signal: AbortSignal, program?: string) {
  try {
    await close();
    const show = (step: Step) => send({ step });
    const made = await onboard({ app: app.id, name: app.name, grants, signal, program }, way, show, chosen || undefined);
    daepilot = made.daepilot;
    if (!daepilot) return;
    const step = await watch(daepilot, way, made.step, show, signal);
    if (step.at !== "ready") return;
    // 연결의 끝은 첫 결과다
    do {
      if (takes === "text") send({ ask: true });
      const given = await input(signal);
      if (!given) return show({ at: "intro" });
      send({ busy: true });
      try {
        send({ result: await run(daepilot, given, step.use, signal) });
      } catch (error) {
        if (takes === "folder" || back(error)) throw error;
        send({ problem: message(error) }); // 글은 그대로 있으니 다시 누르면 된다
      }
    } while (takes === "text"); // 글은 연결을 둔 채 몇 번이고 받는다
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

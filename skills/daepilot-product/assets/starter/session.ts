// 연결부터 첫 결과까지. 브라우저(serve.ts)와 데스크톱(desktop/main.ts)이 같이 쓴다.
import type { Daepilot } from "@daepilot/sdk";
import { app } from "./app.ts";
import { run } from "./job.ts";
import { back, onboard, watch } from "./onboard.ts";
import type { Step } from "./steps.ts";

/** 화면으로 되는 대로 하나씩 보내는 것. 그대로 JSON이 된다 */
export type Line = { step?: Step; result?: Awaited<ReturnType<typeof run>>; problem?: string };
/** 데스크톱 창에 열어 주는 것. desktop/preload.ts가 만들고 page.ts가 쓴다 */
export interface Bridge {
  /** 끝나면 돌아온다. 새로 부르면 앞의 것은 그만둔다 */
  start(chosen: string, show: (line: Line) => void): Promise<void>;
  stop(): void;
}
let daepilot: Daepilot | undefined;

/** folder: 연결된 다음에 묻는다. 고르지 않았으면 undefined를 준다. program: 앱에 넣어 둔 daepilot의 경로 */
export async function start(chosen: string, folder: () => Promise<string | undefined>, send: (line: Line) => void, signal: AbortSignal, program?: string) {
  try {
    await close();
    const show = (step: Step) => send({ step });
    const made = await onboard({ app: app.id, name: app.name, grants: ["run", "folder"], signal, program }, "readOnly", show, chosen || undefined);
    daepilot = made.daepilot;
    if (!daepilot) return;
    const step = await watch(daepilot, "readOnly", made.step, show, signal);
    if (step.at !== "ready") return;
    // 연결의 끝은 첫 결과다
    const where = await folder();
    if (!where) return show({ at: "intro" });
    send({ result: await run(daepilot, where, step.use, signal) });
  } catch (error) {
    const step = back(error);
    send(step ? { step } : { problem: error instanceof Error ? error.message : String(error) });
  }
}

export async function close() {
  const old = daepilot;
  daepilot = undefined;
  await old?.close();
}

// 모든 daepilot 앱의 첫 단계. 데몬에 잇고 지금 어느 자리인지 가른다. 보일 말은 steps.ts, 화면은 connect-screen.ts.
import { connect, DaepilotError, type ConnectOptions, type Daepilot } from "@daepilot/sdk";
import { waits, type Step } from "./steps.ts";

type Agent = Awaited<ReturnType<Daepilot["agents"]>>[number];
/** 앱이 시킬 일의 모양. 같은 AI라도 되는 모양이 다르다 */
export type Way = "answers" | "folder" | "readOnly";

/** 사용자가 '계속하기'를 눌렀을 때 부른다. chosen: 전에 고른 AI의 id */
export async function onboard(
  options: ConnectOptions,
  way: Way,
  show: (step: Step) => void,
  chosen?: string,
): Promise<{ daepilot?: Daepilot; step: Step }> {
  let daepilot: Daepilot | undefined;
  let step: Step;
  show({ at: "connecting" });
  try {
    daepilot = await connect({ ...options, onAsking: () => show({ at: "asking" }) });
    step = await look(daepilot, way, chosen);
  } catch (error) {
    step = back(error) ?? { at: "failed", message: error instanceof Error ? error.message : String(error) };
  }
  show(step);
  return { daepilot, step };
}

/** 연결된 뒤의 자리. '다시 확인'과 AI를 고른 뒤에도 부른다 */
export async function look(daepilot: Daepilot, way: Way, chosen?: string): Promise<Step> {
  const installed = (await daepilot.agents()).filter((a) => a.installed);
  if (!installed.length) return { at: "install" };
  const fit = installed.filter((a) => a[way].hold !== "no");
  if (!fit.length) return { at: "unfit" };
  const picked = fit.find((a) => a.id === chosen);
  if (picked) return picked.loggedIn === false ? { at: "login", agents: names([picked]) } : ready(picked, way);
  // null은 알 수 없다는 뜻이라 막지 않고, 확실한 것 다음에 쓴다
  const open = fit.filter((a) => a.loggedIn !== false);
  if (!open.length) return { at: "login", agents: names(fit) };
  const strict = open.filter((a) => a[way].hold === "strict");
  const first = strict.find((a) => a.loggedIn) ?? strict[0];
  return first ? ready(first, way) : { at: "loose", agents: names(open) };
}

/**
 * 설치나 로그인을 기다린다. 사용자가 앱 밖에서 끝내면 저절로 다음 자리로 간다. 됐는지만 보고, 대신 하지는 않는다.
 * 데몬이 20초마다 새로 살피므로 더 자주 물어도 빨라지지 않는다.
 */
export async function watch(daepilot: Daepilot, way: Way, step: Step, show: (step: Step) => void, signal: AbortSignal): Promise<Step> {
  while (waits(step) && !signal.aborted) {
    await new Promise<void>((done) => {
      const end = () => (clearTimeout(timer), signal.removeEventListener("abort", end), done());
      const timer = setTimeout(end, 3000);
      signal.addEventListener("abort", end);
    });
    if (signal.aborted) break;
    const next = await look(daepilot, way);
    if (next.at !== step.at) show(next);
    step = next;
  }
  return step;
}

const names = (all: Agent[]) => all.map(({ id, name }) => ({ id, name }));
const ready = (a: Agent, way: Way): Step => ({
  at: "ready",
  name: a.name,
  use: { agent: a.id, ...(a[way].hold === "loose" && { loose: true as const }) },
});

/** 일을 하다 난 오류가 연결 문제이면 돌아갈 자리. 아니면 undefined */
export function back(error: unknown): Step | undefined {
  if (!(error instanceof DaepilotError)) return undefined;
  switch (error.kind) {
    case "consent_denied":
    case "unauthorized":
      return { at: "denied" };
    case "agent_login":
      return { at: "login", agents: [] };
    case "agent_missing":
      return { at: "install" };
    case "cancelled":
      return { at: "intro" };
    case "daemon_missing":
      return { at: "failed", message: error.message };
    default:
      return undefined;
  }
}

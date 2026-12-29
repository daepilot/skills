// The first stage of every daepilot app. Connects to the daemon and tells which step the user is at. The words are in steps.ts, the screen in connect-screen.ts.
import { connect, DaepilotError, type ConnectOptions, type Daepilot } from "@daepilot/sdk";
import { waits, type Step } from "./steps.ts";

type Agent = Awaited<ReturnType<Daepilot["agents"]>>[number];
/** The kind of work the app hands over. An agent may do one kind and not another */
export type Way = "answers" | "folder" | "readOnly";

/** Call it when the user has pressed Continue. chosen: the id of the agent they picked before */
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

/** The step once connected. Also called for Check again, and after they picked an agent */
export async function look(daepilot: Daepilot, way: Way, chosen?: string): Promise<Step> {
  const installed = (await daepilot.agents()).filter((a) => a.installed);
  if (!installed.length) return { at: "install" };
  const fit = installed.filter((a) => a[way].hold !== "no");
  if (!fit.length) return { at: "unfit" };
  const picked = fit.find((a) => a.id === chosen);
  if (picked) return picked.loggedIn === false ? { at: "login", agents: names([picked]) } : ready(picked, way);
  // null means it can't be told: don't stop them, but prefer one that is surely logged in
  const open = fit.filter((a) => a.loggedIn !== false);
  if (!open.length) return { at: "login", agents: names(fit) };
  const strict = open.filter((a) => a[way].hold === "strict");
  const first = strict.find((a) => a.loggedIn) ?? strict[0];
  return first ? ready(first, way) : { at: "loose", agents: names(open) };
}

/**
 * Waits for an install or a login. Once the user is done outside the app, it moves on by itself. It only looks; it never does it for them.
 * The daemon looks again every 20 seconds, so asking more often is no faster.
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

/** The step to go back to when an error during work is about the connection. Otherwise undefined */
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

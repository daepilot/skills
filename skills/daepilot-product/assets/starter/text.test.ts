import assert from "node:assert/strict";
import { test } from "node:test";
import { connect, DaepilotError } from "@daepilot/sdk";
import { startTestDaemon } from "@daepilot/sdk/testing";
import { grants, run } from "./text.ts";

type Agent = NonNullable<NonNullable<Parameters<typeof startTestDaemon>[0]>["agent"]>;
const memo = "From last time\nAgreed to send the logo draft by **Friday**\n";

async function using(agent: Agent, f: (job: (signal?: AbortSignal) => ReturnType<typeof run>) => Promise<void>) {
  const daemon = await startTestDaemon({ agent });
  try {
    const daepilot = await connect({ app: "my-app", name: "My App", grants });
    try {
      await f((signal) => run(daepilot, memo, undefined, signal));
    } finally {
      await daepilot.close();
    }
  } finally {
    await daemon.close();
  }
}

test("text: keeps the order and marks what is made up", async () => {
  let asked = "";
  let folder: string | undefined = "?";
  const agent: Agent = (turn) => {
    asked = turn.prompt;
    folder = turn.folder;
    return { items: [{ quote: "Business cards go out with it", what: "Send the business cards" }, { quote: "Agreed to send the logo draft by Friday", what: "Send the logo draft" }, { quote: " ", what: "no quote" }] };
  };
  await using(agent, async (job) => {
    const { items } = await job();
    assert.deepEqual(items.map((i) => [i.what, !!i.doubt]), [["Send the business cards", true], ["Send the logo draft", false], ["no quote", true]]);
    assert.ok(asked.includes(memo));
    assert.equal(folder, undefined);
  });
});

test("text: when the limit is reached, the reason comes through", async () => {
  const agent: Agent = () => {
    throw new DaepilotError("agent_limit", "resets at 3 pm");
  };
  await using(agent, async (job) => {
    await assert.rejects(job(), { kind: "agent_limit" });
  });
});

test("text: stopping stops the AI too", async () => {
  const stop = new AbortController();
  let stopped = false;
  const agent: Agent = ({ signal }) =>
    new Promise((done) => {
      signal.addEventListener("abort", () => {
        stopped = true;
        done({ items: [] });
      });
      stop.abort(); // stop only once the AI has really begun
    });
  await using(agent, async (job) => {
    await assert.rejects(job(stop.signal), { kind: "cancelled" });
    for (let i = 0; i < 50 && !stopped; i++) await new Promise((done) => setTimeout(done, 100));
    assert.ok(stopped);
  });
});

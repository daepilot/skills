import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { connect, DaepilotError } from "@daepilot/sdk";
import { startTestDaemon } from "@daepilot/sdk/testing";
import { grants, run } from "./folder.ts";

type Agent = NonNullable<NonNullable<Parameters<typeof startTestDaemon>[0]>["agent"]>;

async function using(agent: Agent, f: (job: (signal?: AbortSignal) => ReturnType<typeof run>) => Promise<void>) {
  const daemon = await startTestDaemon({ agent });
  try {
    writeFileSync(join(daemon.folder, "memo.md"), "# Notes\nAgreed to send the logo draft by **Friday**\n");
    writeFileSync(join(daemon.folder, "résumé.docx"), "x"); // a name that macOS stores in pieces
    const daepilot = await connect({ app: "my-app", name: "My App", grants });
    try {
      await f((signal) => run(daepilot, daemon.folder, undefined, signal));
    } finally {
      await daepilot.close();
    }
  } finally {
    await daemon.close();
  }
}

test("folder: marks what is made up and which files were left out", async () => {
  let readOnly: boolean | undefined;
  const agent: Agent = (turn) => {
    readOnly = turn.readOnly;
    return {
      read: ["./memo.md"],
      items: [
        { file: "memo.md", quote: "Agreed to send the logo draft by Friday", what: "Send the logo draft" },
        { file: "memo.md", quote: "Business cards go out with it", what: "Send the business cards" },
        { file: "../../etc/hostname", quote: "a", what: "outside the folder" },
      ],
    };
  };
  await using(agent, async (job) => {
    const { items, unread } = await job();
    assert.deepEqual(items.map((i) => !!i.doubt), [false, true, true]);
    assert.deepEqual(unread, ["résumé.docx"]);
    assert.equal(readOnly, true);
  });
});

test("folder: when the limit is reached, the reason comes through", async () => {
  const agent: Agent = () => {
    throw new DaepilotError("agent_limit", "resets at 3 pm");
  };
  await using(agent, async (job) => {
    await assert.rejects(job(), { kind: "agent_limit" });
  });
});

test("folder: stopping stops the AI too", async () => {
  const stop = new AbortController();
  let stopped = false;
  const agent: Agent = ({ signal }) =>
    new Promise((done) => {
      signal.addEventListener("abort", () => {
        stopped = true;
        done({ read: [], items: [] });
      });
      stop.abort(); // stop only once the AI has really begun
    });
  await using(agent, async (job) => {
    await assert.rejects(job(stop.signal), { kind: "cancelled" });
    for (let i = 0; i < 50 && !stopped; i++) await new Promise((done) => setTimeout(done, 100));
    assert.ok(stopped);
  });
});

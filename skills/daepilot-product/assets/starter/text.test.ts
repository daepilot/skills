import assert from "node:assert/strict";
import { test } from "node:test";
import { connect, DaepilotError } from "@daepilot/sdk";
import { startTestDaemon } from "@daepilot/sdk/testing";
import { grants, run } from "./text.ts";

type Agent = NonNullable<NonNullable<Parameters<typeof startTestDaemon>[0]>["agent"]>;
const memo = "지난번 얘기\n로고 시안은 **금요일**까지 보내기로 함\n";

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

test("글: 순서를 지키고, 지어낸 것에 표시한다", async () => {
  let asked = "";
  let folder: string | undefined = "?";
  const agent: Agent = (turn) => {
    asked = turn.prompt;
    folder = turn.folder;
    return { items: [{ quote: "명함도 같이 보내기로 함", what: "명함 보내기" }, { quote: "로고 시안은 금요일까지 보내기로 함", what: "로고 시안 보내기" }, { quote: " ", what: "근거 없음" }] };
  };
  await using(agent, async (job) => {
    const { items } = await job();
    assert.deepEqual(items.map((i) => [i.what, !!i.doubt]), [["명함 보내기", true], ["로고 시안 보내기", false], ["근거 없음", true]]);
    assert.ok(asked.includes(memo));
    assert.equal(folder, undefined);
  });
});

test("글: 한도를 다 쓰면 그 까닭이 온다", async () => {
  const agent: Agent = () => {
    throw new DaepilotError("agent_limit", "resets at 3 pm");
  };
  await using(agent, async (job) => {
    await assert.rejects(job(), { kind: "agent_limit" });
  });
});

test("글: 멈추면 AI도 멈춘다", async () => {
  const stop = new AbortController();
  let stopped = false;
  const agent: Agent = ({ signal }) =>
    new Promise((done) => {
      signal.addEventListener("abort", () => {
        stopped = true;
        done({ items: [] });
      });
      stop.abort(); // AI가 정말 시작한 다음에 멈춘다
    });
  await using(agent, async (job) => {
    await assert.rejects(job(stop.signal), { kind: "cancelled" });
    for (let i = 0; i < 50 && !stopped; i++) await new Promise((done) => setTimeout(done, 100));
    assert.ok(stopped);
  });
});

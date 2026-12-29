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
    writeFileSync(join(daemon.folder, "memo.md"), "# 메모\n로고 시안은 **금요일**까지 보내기로 함\n");
    writeFileSync(join(daemon.folder, "계약.hwp"), "x");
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

test("지어낸 것과 빠뜨린 파일을 표시한다", async () => {
  let readOnly: boolean | undefined;
  const agent: Agent = (turn) => {
    readOnly = turn.readOnly;
    return {
      read: ["./memo.md"],
      items: [
        { file: "memo.md", quote: "로고 시안은 금요일까지 보내기로 함", what: "로고 시안 보내기" },
        { file: "memo.md", quote: "명함도 같이 보내기로 함", what: "명함 보내기" },
        { file: "../../etc/hostname", quote: "a", what: "폴더 밖" },
      ],
    };
  };
  await using(agent, async (job) => {
    const { items, unread } = await job();
    assert.deepEqual(items.map((i) => !!i.doubt), [false, true, true]);
    assert.deepEqual(unread, ["계약.hwp"]);
    assert.equal(readOnly, true);
  });
});

test("한도를 다 쓰면 그 까닭이 온다", async () => {
  const agent: Agent = () => {
    throw new DaepilotError("agent_limit", "resets at 3 pm");
  };
  await using(agent, async (job) => {
    await assert.rejects(job(), { kind: "agent_limit" });
  });
});

test("멈추면 AI도 멈춘다", async () => {
  const stop = new AbortController();
  let stopped = false;
  const agent: Agent = ({ signal }) =>
    new Promise((done) => {
      signal.addEventListener("abort", () => {
        stopped = true;
        done({ read: [], items: [] });
      });
      stop.abort(); // AI가 정말 시작한 다음에 멈춘다
    });
  await using(agent, async (job) => {
    await assert.rejects(job(stop.signal), { kind: "cancelled" });
    for (let i = 0; i < 50 && !stopped; i++) await new Promise((done) => setTimeout(done, 100));
    assert.ok(stopped);
  });
});

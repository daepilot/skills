import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { DaepilotError } from "@daepilot/sdk";
import { startTestDaemon, type TestDaemon } from "@daepilot/sdk/testing";
import { app as product } from "./app.ts";
import { back, look, onboard, watch } from "./onboard.ts";
import { say, type Step } from "./steps.ts";

type Options = Parameters<typeof startTestDaemon>[0];
const app = { app: "my-app", name: "My App", grants: ["run" as const, "folder" as const] };

async function on(options: Options, f: (daemon: TestDaemon, seen: string[], show: (step: Step) => void) => Promise<void>) {
  const daemon = await startTestDaemon(options);
  const seen: string[] = [];
  try {
    await f(daemon, seen, (step) => {
      assert.ok(say(step, product).title);
      seen.push(step.at);
    });
  } finally {
    await daemon.close();
  }
}

for (const [name, options, at] of [
  ["AI가 없다", { agents: [] }, "install"],
  ["이 일을 못 맡기는 AI뿐이다", { agents: ["droid"] }, "unfit"],
  ["로그인이 안 됐다", { loggedIn: false }, "login"],
  ["제한을 다 못 지키는 AI뿐이다", { agents: ["copilot"] }, "loose"],
  ["되는 AI를 알아서 고른다", { agents: ["copilot", "claude"] }, "ready"],
] as const satisfies [string, { agents?: string[]; loggedIn?: boolean }, string][])
  test(name, () =>
    on({ ...options } as Options, async (_daemon, seen, show) => {
      const { daepilot, step } = await onboard(app, "readOnly", show);
      assert.deepEqual(seen, ["connecting", "asking", at]);
      if (step.at === "ready") assert.deepEqual(step.use, { agent: "claude" });
      if (step.at === "loose") {
        const next = await look(daepilot!, "readOnly", step.agents[0]!.id);
        assert.deepEqual(next.at === "ready" && next.use, { agent: "copilot", loose: true });
      }
      await daepilot!.close();
    }),
  );

test("거절하면 멈추고, 다시 누르면 된다", () =>
  on({}, async (daemon, seen, show) => {
    daemon.consent = "deny";
    assert.equal((await onboard(app, "readOnly", show)).step.at, "denied");
    daemon.consent = "allow";
    const { daepilot, step } = await onboard(app, "readOnly", show);
    assert.equal(step.at, "ready");
    assert.deepEqual(seen, ["connecting", "asking", "denied", "connecting", "asking", "ready"]);
    await daepilot!.close();
    // 한 번 허용한 앱에는 다시 묻지 않는다
    seen.length = 0;
    await (await onboard(app, "readOnly", show)).daepilot!.close();
    assert.deepEqual(seen, ["connecting", "ready"]);
  }));

test("허용 창을 두고 그만둘 수 있다", () =>
  on({}, async (daemon, _seen, show) => {
    daemon.consent = "wait";
    const stop = new AbortController();
    const { step } = await onboard({ ...app, signal: stop.signal }, "readOnly", (s) => {
      show(s);
      if (s.at === "asking") stop.abort();
    });
    assert.equal(step.at, "intro");
  }));

test("daepilot을 켤 수 없다", async () => {
  await on({}, async () => {});
  const { step } = await onboard({ ...app, program: "/none" }, "readOnly", () => {});
  assert.equal(step.at, "failed");
});

test("일을 하다 로그인이 풀리면 그 자리로 돌아간다", () => {
  assert.equal(back(new DaepilotError("agent_login", "x"))?.at, "login");
  assert.equal(back(new DaepilotError("agent_limit", "x")), undefined);
});

test("설치하고 로그인하면 저절로 다음으로 간다", { skip: process.platform === "win32" }, () =>
  on({ agents: [] }, async (daemon, seen, show) => {
    const { daepilot, step } = await onboard(app, "readOnly", show);
    const file = join(dirname(daemon.home), "bin", "claude");
    const loggedIn = `${file}.in`;
    // 사용자가 앱 밖에서 하는 일
    const outside = setInterval(() => {
      if (seen.at(-1) === "install" && !existsSync(file))
        writeFileSync(file, `#!/bin/sh\n[ "$1" = auth ] && { [ -e "${loggedIn}" ] && echo '{"loggedIn":true}' || echo '{"loggedIn":false}'; } || echo "9.9.9 (Claude Code)"\n`, { mode: 0o755 });
      if (seen.at(-1) === "login") writeFileSync(loggedIn, "");
    }, 200);
    const end = await watch(daepilot!, "readOnly", step, show, AbortSignal.timeout(55_000));
    clearInterval(outside);
    assert.equal(end.at, "ready");
    assert.deepEqual(seen, ["connecting", "asking", "install", "login", "ready"]);
    await daepilot!.close();
  }));

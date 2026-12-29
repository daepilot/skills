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
      for (const language of ["en", "ko"] as const) assert.ok(say(step, { ...product, language }).title);
      seen.push(step.at);
    });
  } finally {
    await daemon.close();
  }
}

for (const [name, options, at] of [
  ["no agent", { agents: [] }, "install"],
  ["only an agent that can't do this work", { agents: ["droid"] }, "unfit"],
  ["not logged in", { loggedIn: false }, "login"],
  ["only an agent that can't be held to all limits", { agents: ["copilot"] }, "loose"],
  ["picks one that can by itself", { agents: ["copilot", "claude"] }, "ready"],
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

test("a no stops it, and pressing again works", () =>
  on({}, async (daemon, seen, show) => {
    daemon.consent = "deny";
    assert.equal((await onboard(app, "readOnly", show)).step.at, "denied");
    daemon.consent = "allow";
    const { daepilot, step } = await onboard(app, "readOnly", show);
    assert.equal(step.at, "ready");
    assert.deepEqual(seen, ["connecting", "asking", "denied", "connecting", "asking", "ready"]);
    await daepilot!.close();
    // an app that was allowed isn't asked about again
    seen.length = 0;
    await (await onboard(app, "readOnly", show)).daepilot!.close();
    assert.deepEqual(seen, ["connecting", "ready"]);
  }));

test("can be left while the consent dialog is up", () =>
  on({}, async (daemon, _seen, show) => {
    daemon.consent = "wait";
    const stop = new AbortController();
    const { step } = await onboard({ ...app, signal: stop.signal }, "readOnly", (s) => {
      show(s);
      if (s.at === "asking") stop.abort();
    });
    assert.equal(step.at, "intro");
  }));

test("daepilot can't be started", async () => {
  await on({}, async () => {});
  const { step } = await onboard({ ...app, program: "/none" }, "readOnly", () => {});
  assert.equal(step.at, "failed");
});

test("goes back to the login step when the login is lost during work", () => {
  assert.equal(back(new DaepilotError("agent_login", "x"))?.at, "login");
  assert.equal(back(new DaepilotError("agent_limit", "x")), undefined);
});

test("moves on by itself after an install and a login", { skip: process.platform === "win32" }, () =>
  on({ agents: [] }, async (daemon, seen, show) => {
    const { daepilot, step } = await onboard(app, "readOnly", show);
    const file = join(dirname(daemon.home), "bin", "claude");
    const loggedIn = `${file}.in`;
    // what the user does outside the app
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

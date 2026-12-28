// 연결부터 첫 결과까지 브라우저에서 해 본다: npm start -- <폴더>
// 규칙은 daepilot의 docs/guide.md "A page on this computer". Host와 Origin 확인을 빼면 아무 사이트나 내 AI를 쓸 수 있다.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { join } from "node:path";
import type { Daepilot } from "@daepilot/sdk";
import { app } from "./app.ts";
import { run } from "./job.ts";
import { back, onboard, watch } from "./onboard.ts";

const folder = process.argv[2];
if (!folder) throw new Error("폴더를 알려 주세요: npm start -- <폴더>");
const port = Number(process.env.PORT ?? 4321);
const host = `127.0.0.1:${port}`;
const scripts = ["app", "steps", "connect-screen", "page"].map((name) => `/${name}.ts`);
const read = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8");
let daepilot: Daepilot | undefined;

const server = createServer(async (request, response) => {
  const { method, url = "/", headers } = request;
  if (headers.host !== host || (method !== "GET" && headers.origin !== `http://${host}`)) return response.writeHead(403).end();
  if (method === "GET" && url === "/")
    return response.writeHead(200, { "content-type": "text/html; charset=utf-8", "x-frame-options": "DENY" }).end(read("index.html"));
  if (method === "GET" && scripts.includes(url))
    return response.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }).end(stripTypeScriptTypes(read(url)));
  if (method !== "POST" || url !== "/start") return response.writeHead(404).end();

  // 한 줄에 하나씩, 되는 대로 보낸다. 창을 닫거나 그만두면 AI도 멈춘다
  const stop = new AbortController();
  response.on("close", () => stop.abort());
  const send = (line: object) => response.write(`${JSON.stringify(line)}\n`);
  try {
    let chosen = "";
    for await (const piece of request.setEncoding("utf8")) chosen += piece;
    await daepilot?.close();
    const options = { app: app.id, name: app.name, grants: ["run" as const, "folder" as const], signal: stop.signal };
    const made = await onboard(options, "readOnly", (step) => send({ step }), chosen || undefined);
    daepilot = made.daepilot;
    // 연결의 끝은 첫 결과다
    const step = daepilot ? await watch(daepilot, "readOnly", made.step, (step) => send({ step }), stop.signal) : made.step;
    if (daepilot && step.at === "ready") send({ result: await run(daepilot, folder, step.use, stop.signal) });
  } catch (error) {
    const step = back(error);
    send(step ? { step } : { problem: error instanceof Error ? error.message : String(error) });
  }
  response.end();
});
server.listen(port, "127.0.0.1", () => console.log(`http://${host}`));

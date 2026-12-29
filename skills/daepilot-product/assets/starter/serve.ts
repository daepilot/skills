// 연결부터 첫 결과까지 브라우저에서 해 본다: npm start (폴더를 읽는 일이면 npm start -- <폴더>)
// 규칙은 daepilot의 docs/guide.md "A page on this computer". Host와 Origin 확인을 빼면 아무 사이트나 내 AI를 쓸 수 있다.
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { join } from "node:path";
import { takes } from "./job.ts";
import { start } from "./session.ts";

const folder = process.argv[2];
if (takes === "folder" && !folder) throw new Error("폴더를 알려 주세요: npm start -- <폴더>");
const port = Number(process.env.PORT ?? 4321);
const host = `127.0.0.1:${port}`;
const scripts = ["app", "steps", "connect-screen", "page"].map((name) => `/${name}.ts`);
const read = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8");
/** 화면이 부르는 것만 내준다: 이 폴더의 .css와 fonts/의 글꼴 */
const styles = /^\/(?:[\w-]+\.css|fonts\/[\w-]+\.woff2)$/;

let give: (text?: string) => void = () => {};
/** 화면이 /give로 글을 줄 때까지 기다린다 */
const text = (signal: AbortSignal) =>
  new Promise<string | undefined>((done) => {
    give = done;
    signal.addEventListener("abort", () => done(undefined), { once: true });
    if (signal.aborted) done(undefined);
  });

const server = createServer(async (request, response) => {
  const { method, url = "/", headers } = request;
  if (headers.host !== host || (method !== "GET" && headers.origin !== `http://${host}`)) return response.writeHead(403).end();
  if (method === "GET" && url === "/")
    return response.writeHead(200, { "content-type": "text/html; charset=utf-8", "x-frame-options": "DENY" }).end(read("index.html"));
  if (method === "GET" && scripts.includes(url))
    return response.writeHead(200, { "content-type": "text/javascript; charset=utf-8" }).end(stripTypeScriptTypes(read(url)));
  if (method === "GET" && styles.test(url) && existsSync(join(import.meta.dirname, url)))
    return response.writeHead(200, { "content-type": url.endsWith(".css") ? "text/css; charset=utf-8" : "font/woff2" }).end(readFileSync(join(import.meta.dirname, url)));
  if (method !== "POST" || (url !== "/start" && url !== "/give")) return response.writeHead(404).end();
  let body = "";
  for await (const piece of request.setEncoding("utf8")) body += piece;
  if (url === "/give") return give(body), response.writeHead(204).end();

  // 한 줄에 하나씩, 되는 대로 보낸다. 창을 닫거나 그만두면 AI도 멈춘다
  const stop = new AbortController();
  response.on("close", () => stop.abort());
  await start(body, takes === "text" ? text : async () => folder, (line) => response.write(`${JSON.stringify(line)}\n`), stop.signal);
  response.end();
});
server.listen(port, "127.0.0.1", () => console.log(`http://${host}`));

// From connecting to the first result, in a browser: npm start (npm start -- <folder> if the job reads a folder)
// The rules are in daepilot's docs/guide.md, "A page on this computer". Without the checks of Host and Origin any website could use this person's AI.
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { stripTypeScriptTypes } from "node:module";
import { join } from "node:path";
import { takes } from "./job.ts";
import { start } from "./session.ts";

const folder = process.argv[2];
if (takes === "folder" && !folder) throw new Error("Which folder? npm start -- <folder>");
const port = Number(process.env.PORT ?? 4321);
const host = `127.0.0.1:${port}`;
const scripts = ["app", "steps", "connect-screen", "page"].map((name) => `/${name}.ts`);
const read = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8");
/** Serves only what the page asks for: .css files of this folder and the fonts in fonts/ */
const styles = /^\/(?:[\w-]+\.css|fonts\/[\w-]+\.woff2)$/;

let give: (text?: string) => void = () => {};
/** Waits until the page sends a text to /give */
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

  // One per line, as it happens. When the tab closes or the user leaves, the AI stops too
  const stop = new AbortController();
  response.on("close", () => stop.abort());
  await start(body, takes === "text" ? text : async () => folder, (line) => response.write(`${JSON.stringify(line)}\n`), stop.signal);
  response.end();
});
server.listen(port, "127.0.0.1", () => console.log(`http://${host}`));

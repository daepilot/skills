// 데스크톱 앱으로 묶는다.
//   node desktop/build.mjs                 build/만 만든다. npx electron build 로 켠다
//   node desktop/build.mjs win [--fast]    윈도우 설치 파일까지: release/. 리눅스에서도 된다. 몇 분 걸린다. --fast는 확인용(크기가 두 배)
//   node desktop/build.mjs linux           release/linux-unpacked. node desktop/check.mjs packed가 이것을 본다. 남에게 주지 않는다
// 묶을 때는 DAEPILOT_BIN이 그 운영체제용 daepilot 프로그램이어야 한다(윈도우면 daepilot.exe).
// 설치 파일은 NSIS의 makensis가 만든다: 우분투 apt-get install nsis, 윈도우 nsis.sourceforge.io
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative } from "node:path";
import { build as bundle } from "esbuild";
import { app } from "../app.ts";

const root = join(import.meta.dirname, "..");
const out = join(root, "build");
const [system] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const { version = "0.1.0" } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
const common = { bundle: true, minify: true, legalComments: "linked", absWorkingDir: root, outdir: out };
await bundle({ ...common, entryPoints: { main: "desktop/main.ts" }, outExtension: { ".js": ".mjs" }, platform: "node", format: "esm", target: "node22", external: ["electron"] });
await bundle({ ...common, entryPoints: { preload: "desktop/preload.ts" }, outExtension: { ".js": ".cjs" }, platform: "node", format: "cjs", external: ["electron"] });
await bundle({ ...common, entryPoints: { page: "page.ts" }, platform: "browser", format: "iife" });

const html = readFileSync(join(root, "index.html"), "utf8");
const script = '<script type="module" src="/page.ts"></script>';
if (!html.includes(script)) throw new Error(`index.html에 ${script} 줄이 있어야 해요`);
const rules = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'" />`;
writeFileSync(join(out, "index.html"), html.replace(script, `${rules}\n    <script defer src="page.js"></script>`));
for (const name of readdirSync(root)) if (name.endsWith(".css") || name === "fonts") cpSync(join(root, name), join(out, name), { recursive: true });
// productName이 자료 폴더의 이름이 된다. 나중에 바꾸면 사용자의 자료를 못 찾는다
writeFileSync(join(out, "package.json"), JSON.stringify({ name: app.id, productName: app.name, version, description: app.name, author: app.id, type: "module", main: "main.mjs" }));

if (system) {
  const program = process.env.DAEPILOT_BIN;
  if (!program || !existsSync(program) || program.endsWith(".exe") !== (system === "win")) throw new Error(`DAEPILOT_BIN에 ${system}용 daepilot 프로그램의 경로를 적어 주세요`);
  const icon = join(root, "icon.png");
  if (!existsSync(icon)) console.warn("icon.png(256×256)가 없어 Electron의 기본 아이콘으로 나가요");
  const { build, Platform, Arch } = await import("electron-builder");
  const electronVersion = createRequire(import.meta.url)("electron/package.json").version;
  await build({
    projectDir: out,
    targets: (system === "win" ? Platform.WINDOWS : Platform.LINUX).createTarget("dir", Arch.x64),
    publish: "never",
    config: {
      appId: app.id,
      electronVersion,
      directories: { output: join(root, "release") },
      files: ["**/*"],
      extraResources: [{ from: program, to: `daepilot/daepilot${system === "win" ? ".exe" : ""}` }],
      // runAsNode가 켜져 있으면 아무 스크립트나 이 앱인 척 사용자의 AI를 쓸 수 있다
      electronFuses: { runAsNode: false, enableNodeOptionsEnvironmentVariable: false, enableNodeCliInspectArguments: system === "linux" },
      electronLanguages: ["ko", "en-US"],
      npmRebuild: false,
      icon: existsSync(icon) ? icon : undefined,
      win: { signExecutable: false },
    },
  });
  if (system === "win") installer(join(root, "release/win-unpacked"), existsSync(icon) ? icon : undefined);
}

function installer(from, icon) {
  // 지울 때는 설치하며 넣은 것만 지운다
  const inside = readdirSync(from, { recursive: true, withFileTypes: true });
  const at = (e) => `"$INSTDIR\\${relative(from, join(e.parentPath, e.name)).replaceAll("/", "\\")}"`;
  const files = inside.filter((e) => !e.isDirectory()).map((e) => `Delete ${at(e)}`);
  const folders = inside.filter((e) => e.isDirectory()).map((e) => `RMDir ${at(e)}`);
  writeFileSync(join(out, "remove.nsh"), `\ufeff${[...files, ...folders.sort((a, b) => b.length - a.length)].join("\n")}\n`);
  if (icon) writeFileSync(join(out, "icon.ico"), ico(readFileSync(icon)));
  const to = join(root, "release", `${app.id}-setup-${version}.exe`);
  const define = { NAME: app.name, ID: app.id, VERSION: version, FROM: from, OUT: to, REMOVE: join(out, "remove.nsh"), ...(process.argv.includes("--fast") && { FAST: 1 }), ...(icon && { ICON: join(out, "icon.ico") }) };
  const args = ["-V2", "-INPUTCHARSET", "UTF8", ...Object.entries(define).map(([k, v]) => `-D${k}=${v}`), join(import.meta.dirname, "installer.nsi")];
  execFileSync("makensis", args, { stdio: "inherit", env: { ...process.env, ...(process.platform !== "win32" && { LC_ALL: "C.UTF-8" }) } });
  console.log(`${to} (${Math.round(statSync(to).size / 1e6)}MB)`);
}

/** PNG를 그대로 담은 ICO */
function ico(png) {
  const head = Buffer.alloc(22);
  for (const [value, where] of [[1, 2], [1, 4], [1, 10], [32, 12]]) head.writeUInt16LE(value, where);
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, png]);
}

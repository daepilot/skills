// Packs the desktop app.
//   node desktop/build.mjs                 only makes build/. Start it with npx electron build
//   node desktop/build.mjs win [--fast]    the Windows installer too: release/. Works on Linux as well. Takes a few minutes. --fast is for a look (twice the size)
//   node desktop/build.mjs linux           release/linux-unpacked, for node desktop/check.mjs packed. Not to be given to anyone
// For packing, DAEPILOT_BIN must be the daepilot program for that system (daepilot.exe for Windows).
// The installer is made by makensis of NSIS: apt-get install nsis on Ubuntu, nsis.sourceforge.io on Windows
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
if (!html.includes(script)) throw new Error(`index.html must have the line ${script}`);
const rules = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'" />`;
writeFileSync(join(out, "index.html"), html.replace(script, `${rules}\n    <script defer src="page.js"></script>`));
for (const name of readdirSync(root)) if (name.endsWith(".css") || name === "fonts") cpSync(join(root, name), join(out, name), { recursive: true });
// productName names the folder of the user's data. Change it later and the app can't find that data
writeFileSync(join(out, "package.json"), JSON.stringify({ name: app.id, productName: app.name, version, description: app.name, author: app.id, type: "module", main: "main.mjs" }));

if (system) {
  const program = process.env.DAEPILOT_BIN;
  if (!program || !existsSync(program) || program.endsWith(".exe") !== (system === "win")) throw new Error(`Set DAEPILOT_BIN to the path of the daepilot program for ${system}`);
  const icon = join(root, "icon.png");
  if (!existsSync(icon)) console.warn("No icon.png (256×256), so the app gets Electron's default icon");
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
      // With runAsNode on, any script could pass for this app and use the user's AI
      electronFuses: { runAsNode: false, enableNodeOptionsEnvironmentVariable: false, enableNodeCliInspectArguments: system === "linux" },
      electronLanguages: [...new Set(["en-US", app.language === "en" ? "en-US" : app.language])],
      npmRebuild: false,
      icon: existsSync(icon) ? icon : undefined,
      win: { signExecutable: false },
    },
  });
  if (system === "win") installer(join(root, "release/win-unpacked"), existsSync(icon) ? icon : undefined);
}

function installer(from, icon) {
  // Uninstalling removes only what the installer put there
  const inside = readdirSync(from, { recursive: true, withFileTypes: true });
  const at = (e) => `"$INSTDIR\\${relative(from, join(e.parentPath, e.name)).replaceAll("/", "\\")}"`;
  const files = inside.filter((e) => !e.isDirectory()).map((e) => `Delete ${at(e)}`);
  const folders = inside.filter((e) => e.isDirectory()).map((e) => `RMDir ${at(e)}`);
  writeFileSync(join(out, "remove.nsh"), `\ufeff${[...files, ...folders.sort((a, b) => b.length - a.length)].join("\n")}\n`);
  if (icon) writeFileSync(join(out, "icon.ico"), ico(readFileSync(icon)));
  const to = join(root, "release", `${app.id}-setup-${version}.exe`);
  const define = { NAME: app.name, ID: app.id, VERSION: version, FROM: from, OUT: to, REMOVE: join(out, "remove.nsh"), LANGUAGE: app.language, ...(process.argv.includes("--fast") && { FAST: 1 }), ...(icon && { ICON: join(out, "icon.ico") }) };
  const args = ["-V2", "-INPUTCHARSET", "UTF8", ...Object.entries(define).map(([k, v]) => `-D${k}=${v}`), join(import.meta.dirname, "installer.nsi")];
  execFileSync("makensis", args, { stdio: "inherit", env: { ...process.env, ...(process.platform !== "win32" && { LC_ALL: "C.UTF-8" }) } });
  console.log(`${to} (${Math.round(statSync(to).size / 1e6)}MB)`);
}

/** An ICO that holds the PNG as it is */
function ico(png) {
  const head = Buffer.alloc(22);
  for (const [value, where] of [[1, 2], [1, 4], [1, 10], [32, 12]]) head.writeUInt16LE(value, where);
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, png]);
}

// The main process of the desktop app. The SDK is used only here: the window is a web page, and the daemon turns those away.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { app as electron, BrowserWindow, dialog, ipcMain, Menu, session, shell, type IpcMainEvent, type IpcMainInvokeEvent } from "electron";
import { app } from "../app.ts";
import { takes } from "../job.ts";
import { close, start } from "../session.ts";

const page = join(import.meta.dirname, "index.html");
const home = pathToFileURL(page).href;
const same = (url: string) => url.split("#")[0] === home;
const ours = (event: IpcMainEvent | IpcMainInvokeEvent) => event.senderFrame === event.sender.mainFrame && same(event.senderFrame?.url ?? "");
const outside = (url: string) => void (url.startsWith("https://") && shell.openExternal(url));

// The daepilot installed with the app. If the computer has a newer one, the SDK uses that
const program = join(process.resourcesPath, "daepilot", process.platform === "win32" ? "daepilot.exe" : "daepilot");
const shipped = electron.isPackaged && existsSync(program) ? program : undefined;

let win: BrowserWindow | undefined;
let stop = new AbortController();

function open() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1120, height: 760, minWidth: 380, minHeight: 560,
    title: app.name,
    webPreferences: { preload: join(import.meta.dirname, "preload.cjs"), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false },
  });
  win.webContents.setWindowOpenHandler(({ url }) => (outside(url), { action: "deny" }));
  // A file dropped on the window doesn't replace the app
  win.webContents.on("will-navigate", (event, url) => {
    if (same(url)) return;
    event.preventDefault();
    outside(url);
  });
  win.webContents.session.setPermissionRequestHandler((_contents, _what, done) => done(false));
  void win.loadFile(page);
}

async function folder(): Promise<string | undefined> {
  const { canceled, filePaths } = await dialog.showOpenDialog(win!, { title: "Folder to read", properties: ["openDirectory"] });
  return canceled ? undefined : filePaths[0];
}

let give: (text?: string) => void = () => {};
/** Waits until the window gives a text */
const text = (signal: AbortSignal) =>
  new Promise<string | undefined>((done) => {
    give = done;
    signal.addEventListener("abort", () => done(undefined), { once: true });
    if (signal.aborted) done(undefined);
  });

ipcMain.handle("start", async (event, id: number, chosen: string) => {
  if (!ours(event)) return;
  stop.abort();
  const mine = (stop = new AbortController());
  await start(String(chosen), takes === "text" ? text : folder, (line) => event.sender.isDestroyed() || event.sender.send("line", id, line), mine.signal, shipped);
});
ipcMain.on("give", (event, text: string) => void (ours(event) && give(String(text))));
ipcMain.on("stop", (event) => void (ours(event) && stop.abort()));

// Two windows would overwrite each other's data. Only one runs
if (!electron.requestSingleInstanceLock()) electron.quit();
else {
  electron.on("second-instance", () => {
    if (win?.isMinimized()) win.restore();
    win?.focus();
  });
  electron.commandLine.appendSwitch("lang", app.language); // date inputs take their order from this
  void electron.whenReady().then(() => {
    // so that no spelling dictionary is downloaded
    session.defaultSession.setSpellCheckerLanguages([]);
    session.defaultSession.setSpellCheckerEnabled(false);
    open();
  });
  // Closing the window ends the work too: nobody is there to see the result
  electron.on("window-all-closed", async () => {
    stop.abort();
    await Promise.race([new Promise((done) => setTimeout(done, 300)).then(close), new Promise((done) => setTimeout(done, 1500))]);
    electron.quit();
  });
}

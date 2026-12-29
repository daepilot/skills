// 데스크톱 앱의 메인 프로세스. SDK는 여기서만 쓴다. 창은 웹 페이지라서 데몬이 받아 주지 않는다.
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

// 앱과 함께 설치된 daepilot. 사용자 PC에 더 새것이 있으면 SDK가 그것을 쓴다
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
  // 파일을 창에 떨어뜨려도 앱 화면을 떠나지 않는다
  win.webContents.on("will-navigate", (event, url) => {
    if (same(url)) return;
    event.preventDefault();
    outside(url);
  });
  win.webContents.session.setPermissionRequestHandler((_contents, _what, done) => done(false));
  void win.loadFile(page);
}

async function folder(): Promise<string | undefined> {
  const { canceled, filePaths } = await dialog.showOpenDialog(win!, { title: "읽을 폴더", properties: ["openDirectory"] });
  return canceled ? undefined : filePaths[0];
}

let give: (text?: string) => void = () => {};
/** 창이 글을 줄 때까지 기다린다 */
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

// 창이 둘이면 서로의 자료를 덮어쓴다. 한 번만 켠다
if (!electron.requestSingleInstanceLock()) electron.quit();
else {
  electron.on("second-instance", () => {
    if (win?.isMinimized()) win.restore();
    win?.focus();
  });
  electron.commandLine.appendSwitch("lang", "ko"); // 날짜 칸이 연-월-일 순서로 나오게
  void electron.whenReady().then(() => {
    // 맞춤법 사전을 인터넷에서 내려받지 않게
    session.defaultSession.setSpellCheckerLanguages([]);
    session.defaultSession.setSpellCheckerEnabled(false);
    open();
  });
  // 창을 닫으면 읽던 것도 그만둔다. 결과를 볼 사람이 없다
  electron.on("window-all-closed", async () => {
    stop.abort();
    await Promise.race([new Promise((done) => setTimeout(done, 300)).then(close), new Promise((done) => setTimeout(done, 1500))]);
    electron.quit();
  });
}

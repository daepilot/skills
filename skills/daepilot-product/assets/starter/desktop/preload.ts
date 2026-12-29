// Between the window and the main process. The window gets nothing but what stands here.
import { contextBridge, ipcRenderer } from "electron";
import type { Bridge, Line } from "../session.ts";

let last = 0;
let heard: (line: Line) => void = () => {};
// Never stops listening. The reply that it is over can come before the last line, and stopping then would lose the result
ipcRenderer.on("line", (_event, of: number, line: Line) => of === last && heard(line));

const bridge: Bridge = {
  async start(chosen, show) {
    heard = show;
    await ipcRenderer.invoke("start", ++last, chosen);
  },
  give: (text) => ipcRenderer.send("give", text),
  stop: () => ipcRenderer.send("stop"),
};
contextBridge.exposeInMainWorld("desktop", bridge);

// 창과 메인 프로세스 사이. 창에 열어 주는 것은 여기 적힌 것뿐이다.
import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";
import type { Bridge, Line } from "../session.ts";

let last = 0;
const bridge: Bridge = {
  async start(chosen, show) {
    const id = ++last;
    const heard = (_event: IpcRendererEvent, of: number, line: Line) => of === id && show(line);
    ipcRenderer.on("line", heard);
    try {
      await ipcRenderer.invoke("start", id, chosen);
    } finally {
      ipcRenderer.off("line", heard);
    }
  },
  stop: () => ipcRenderer.send("stop"),
};
contextBridge.exposeInMainWorld("desktop", bridge);

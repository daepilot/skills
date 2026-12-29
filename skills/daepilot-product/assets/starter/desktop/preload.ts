// 창과 메인 프로세스 사이. 창에 열어 주는 것은 여기 적힌 것뿐이다.
import { contextBridge, ipcRenderer } from "electron";
import type { Bridge, Line } from "../session.ts";

let last = 0;
let heard: (line: Line) => void = () => {};
// 듣기를 멈추지 않는다. "끝났다"는 답이 마지막 줄보다 먼저 올 수 있어서, 그때 멈추면 결과를 놓친다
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

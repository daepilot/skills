// 연결의 자리와 보일 말. SDK를 부르지 않아서 화면(브라우저, Electron 창)에서도 쓴다.
import type { App } from "./app.ts";

export interface Choice {
  id: string;
  name: string;
}
/** run에 그대로 넘긴다 */
export interface Use {
  agent: string;
  loose?: true;
}
export type Step =
  | { at: "intro" | "connecting" | "asking" | "denied" | "install" | "unfit" }
  | { at: "login" | "loose"; agents: Choice[] }
  | { at: "ready"; use: Use; name: string }
  | { at: "failed"; message: string };

/** 한 자리에 제목 한 줄과 단추 하나. note는 없으면 막히거나 속는 것만 적는다 */
export interface Words {
  title: string;
  note?: string;
  /** 누르면 처음부터 다시 잇는다. 이미 허락했으면 또 묻지 않는다 */
  button?: string;
  /** 앱 밖에서 할 일의 공식 안내. 설치와 로그인은 앱이 대신하지 않는다 */
  link?: { text: string; href: string };
}

const GUIDE = "https://code.claude.com/docs/ko/quickstart";
/** 사용자가 앱 밖에서 끝내면 저절로 다음으로 가는 자리. onboard.ts의 watch가 지켜본다 */
export const waits = (step: Step) => step.at === "install" || step.at === "unfit" || step.at === "login";

// 허락 창(daemon)이 쓰는 말과 맞춘다: 허락, 예/아니요
export function say(step: Step, app: Pick<App, "name" | "sends">): Words {
  switch (step.at) {
    case "intro":
      return { title: `${app.name} 시작하기`, button: "daepilot으로 계속하기", note: app.sends };
    case "connecting":
      return { title: "연결하는 중" };
    case "asking":
      return { title: "허락 창에서 ‘예’를 눌러 주세요" };
    case "denied":
      return { title: "연결하지 않았어요", button: "다시 시도" };
    case "install":
    case "unfit":
      return { title: "Claude Code가 필요해요", link: { text: "설치 안내 보기", href: GUIDE }, note: "무료 요금제로는 쓸 수 없어요" };
    case "login":
      return { title: "터미널에서 로그인해 주세요", note: login(step.agents) };
    case "loose":
      return { title: "에이전트 선택", note: "앱이 정한 범위를 벗어날 수 있어요" };
    case "ready":
      return { title: "연결됐어요" };
    case "failed":
      return { title: "연결하지 못했어요", button: "다시 시도", note: step.message };
  }
}

const login = (agents: Choice[]) =>
  agents.length === 1 && agents[0]!.id === "claude" ? "claude를 실행하면 로그인이 시작돼요" : agents.map((a) => a.name).join(", ");

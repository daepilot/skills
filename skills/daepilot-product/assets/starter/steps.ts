// The steps of connecting and what to say at each. It doesn't use the SDK, so a page (browser, Electron window) can load it.
import type { App } from "./app.ts";

export interface Choice {
  id: string;
  name: string;
}
/** Goes to `run` as it is */
export interface Use {
  agent: string;
  loose?: true;
}
export type Step =
  | { at: "intro" | "connecting" | "asking" | "denied" | "install" | "unfit" }
  | { at: "login" | "loose"; agents: Choice[] }
  | { at: "ready"; use: Use; name: string }
  | { at: "failed"; message: string };

/** One title and one button for each step. `note` only says what people would get stuck on or be misled about without it */
export interface Words {
  title: string;
  note?: string;
  /** Connects from the start. Whoever has allowed the app isn't asked again */
  button?: string;
  /** The official guide for what is done outside the app. The app never installs or logs in for the user */
  link?: { text: string; href: string };
}

/** Steps that move on by themselves once the user is done outside the app. `watch` in onboard.ts looks out for them */
export const waits = (step: Step) => step.at === "install" || step.at === "unfit" || step.at === "login";

// "Yes" is what the button in daepilot's consent dialog says. That dialog follows the language of the system, not of the app
const WORDS = {
  en: {
    intro: (name: string) => `Get started with ${name}`,
    go: "Continue with daepilot",
    connecting: "Connecting",
    asking: "Choose “Yes” in the consent dialog",
    denied: "Not connected",
    retry: "Try again",
    install: "Claude Code is needed",
    guide: "See how to install it",
    href: "https://code.claude.com/docs/en/quickstart",
    paid: "The free plan doesn’t include it",
    login: "Log in from a terminal",
    claude: "Run claude and the login begins",
    loose: "Choose an agent",
    beyond: "It may go beyond the limits this app sets",
    ready: "Connected",
    failed: "Couldn’t connect",
    again: "Check again",
    cancel: "Cancel",
  },
  ko: {
    intro: (name: string) => `${name} 시작하기`,
    go: "daepilot으로 계속하기",
    connecting: "연결하는 중",
    asking: "허락 창에서 ‘예’를 눌러 주세요",
    denied: "연결하지 않았어요",
    retry: "다시 시도",
    install: "Claude Code가 필요해요",
    guide: "설치 안내 보기",
    href: "https://code.claude.com/docs/ko/quickstart",
    paid: "무료 요금제로는 쓸 수 없어요",
    login: "터미널에서 로그인해 주세요",
    claude: "claude를 실행하면 로그인이 시작돼요",
    loose: "에이전트 선택",
    beyond: "앱이 정한 범위를 벗어날 수 있어요",
    ready: "연결됐어요",
    failed: "연결하지 못했어요",
    again: "다시 확인",
    cancel: "취소",
  },
};
export const words = (app: Pick<App, "language">) => WORDS[app.language];

export function say(step: Step, app: App): Words {
  const w = words(app);
  switch (step.at) {
    case "intro":
      return { title: w.intro(app.name), button: w.go, note: app.sends };
    case "connecting":
      return { title: w.connecting };
    case "asking":
      return { title: w.asking };
    case "denied":
      return { title: w.denied, button: w.retry };
    case "install":
    case "unfit":
      return { title: w.install, link: { text: w.guide, href: w.href }, note: w.paid };
    case "login":
      return { title: w.login, note: step.agents.length === 1 && step.agents[0]!.id === "claude" ? w.claude : step.agents.map((a) => a.name).join(", ") };
    case "loose":
      return { title: w.loose, note: w.beyond };
    case "ready":
      return { title: w.ready };
    case "failed":
      return { title: w.failed, button: w.retry, note: step.message };
  }
}

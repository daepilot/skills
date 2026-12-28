/** 제품마다 바꾸는 것은 여기와 job.ts다. 연결 화면의 나머지 말과 모양은 모든 daepilot 앱이 같다 */
export const app = {
  id: "my-app",
  name: "My App",
  /** 이 PC 밖으로 나가는 것. 연결 화면 맨 아래 작은 한 줄이다. 짧게, 사실대로 */
  sends: "읽은 내용은 에이전트 회사로 전송돼요",
};
export type App = typeof app;

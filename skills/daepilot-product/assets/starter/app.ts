/** 제품의 이름표. 하는 일은 job.ts에서 고른다. 연결 화면의 나머지 말과 모양은 모든 daepilot 앱이 같다 */
export const app = {
  id: "my-app",
  name: "My App",
  /** 이 PC 밖으로 나가는 것과 드는 것. 연결 화면 맨 아래 작은 한 줄이다. 짧게, 사실대로 */
  sends: "넣은 글을 AI 회사로 보내고 사용량을 써요",
};
export type App = typeof app;

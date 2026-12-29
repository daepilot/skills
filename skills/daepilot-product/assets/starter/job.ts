/** 제품이 AI에게 맡기는 일. 글을 받는 일이면 text.ts, 폴더를 읽는 일이면 folder.ts로 바꾼다. 안 쓰는 쪽과 그 시험은 지운다 */
export * from "./text.ts";

/** 화면에 보이는 답의 모양. 바꾸면 page.ts, probe.ts, desktop/check.mjs도 맞춘다 */
export interface Answer {
  /** AI가 준 순서 그대로. 못 믿을 것도 버리지 않고 doubt를 달아 둔다 */
  items: Item[];
  /** 폴더를 읽는 일에서, AI가 읽었다고 하지 않은 파일 */
  unread?: string[];
}
export interface Item {
  what: string;
  /** 원문 그대로 옮긴 한 줄 */
  quote: string;
  file?: string;
  /** 앱이 코드로 견주어 보고 의심하는 까닭. AI에게 묻지 않는다 */
  doubt?: string;
}

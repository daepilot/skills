/** What the product hands to the AI. text.ts takes a text; for reading a folder change this to folder.ts. Delete the one you don't use, and its test */
export * from "./text.ts";

/** The answer that the screen shows. If you change it, change page.ts, probe.ts and desktop/check.mjs too */
export interface Answer {
  /** In the order the AI gave them. What can't be trusted is kept too, with a `doubt` */
  items: Item[];
  /** When it reads a folder: the files the AI doesn't claim to have read */
  unread?: string[];
}
export interface Item {
  what: string;
  /** A line copied word for word from the source */
  quote: string;
  file?: string;
  /** Why the app doubts it, from a comparison in code. The AI is never asked for this */
  doubt?: string;
}

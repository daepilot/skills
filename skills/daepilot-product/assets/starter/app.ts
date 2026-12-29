/** The product's name tag. What it does is chosen in job.ts. The other words and the look of the connect screen are the same in every daepilot app */
export const app = {
  id: "my-app",
  name: "My App",
  /** The language of the connect screen and the installer: "en" or "ko". Another one is added in steps.ts and installer.nsi */
  language: "en" as "en" | "ko",
  /** What leaves this computer and what it costs: the small line under the button. Short and true, in the app's language */
  sends: "Sends your text to the AI company and counts toward your plan",
};
export type App = typeof app;

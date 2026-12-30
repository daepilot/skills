# Does it fit daepilot?

Put each question to every line of the PRD. The facts are from `limits.md` in `daepilot-context`. If it differs from this, it is right, and it has the conditions. Read it before you say that something works.

| Ask | A line fails if it says | The fact | Write instead |
|---|---|---|---|
| **Whose computer does the AI run on?** | Our server answers all customers. Anyone with the link can use it. A phone app that works alone | It runs on the computer the app runs on, with the agent of that computer's owner | An app each person installs. A page opened on one's own computer. A phone paired with a computer that is on. Otherwise an AI API |
| **Is that computer on?** | Around the clock. Every night at 3, whatever happens | Nothing runs while the computer is off. With the app closed, new work starts only through an extension or a paired phone | "While the computer is on", and what happens to the work that was missed |
| **Is anyone there to say yes?** | Tidies the files at night and asks before each change | A question that nobody answers counts as a no | At night it only reads and writes down suggestions. Changes wait for the person |
| **What does each user need?** | Install it and go. No account. Free | Each needs a coding agent, installed and logged in, on a plan or with an API key. The work counts toward their limit | Say so in the PRD, and in the text that introduces the app |
| **What goes in, what comes out?** | Makes pictures. Reads the answer aloud. Listens to a recording | In: text, and files the agent can read. Out: text or data. Photos and PDFs go in as files in a folder, and not every agent can look at them | Text or data, with ordinary code or another service for the rest. Count on no audio or video |
| **What does it have to know?** | Today's prices, news, "searches the web". Finds similar items among all records | No web search. No embeddings | The app fetches the page and puts it into the prompt. Code narrows down, the AI reads what is left |
| **How much, how fast?** | Thousands in a few minutes. Suggestions while typing. "Within 2 seconds" | Four tasks at a time over all apps, each starts a program, and the plan has a limit | What happens while it works and when the limit is reached. A number only after measuring |
| **How right does it have to be?** | 100% accurate. Saves or sends by itself | The shape of the answer is checked, not whether it is true | Code compares what can be compared, a person confirms what is hard to undo, and what is unknown stays blank |
| **Which agent?** | Works with any AI | They differ. Text in, answer out works with most. Photos and read-only folders don't work with Codex | Name the agent it is made for |
| **What leaves the computer?** | Nothing is sent anywhere. Safe because it is local | What the agent is given or reads goes to its AI company | What is sent, to whom, and what is left out |
| **Who gets the app?** | We sell it. Our customers log in with Claude in our app | The terms for giving it to others are the maker's to clear, and the app has no login of its own for the agent | "For my own use first", and `steps/8-ship.md` in `daepilot-product` before others get it |
| **Does this need an AI?** | The AI adds up, sorts, reminds, draws the calendar | Code does that exactly, at once, for nothing | "Code". If no line is left for the AI, the app doesn't need daepilot |

## Pairs that collide

Each is fine alone. Look for them in different sections.

- "Nothing leaves the computer" and "the AI reads the contracts"
- "No setup" or "free" and "uses your own Claude Code"
- "Runs by itself at night" and "asks before every change"
- "Works anywhere on the phone" and "no computer needed to stay on"
- "Everything is automatic" and "nothing wrong may ever be saved"
- "Everyone in the team sees the same list" and "no server"
- "For now only me" and features for roles, invitations and payment

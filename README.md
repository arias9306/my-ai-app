# my-ai-app

A learning repo for building AI chat apps with [AG-UI](https://docs.ag-ui.com), [CopilotKit](https://docs.copilotkit.ai) and [Mastra](https://mastra.ai/docs). It has one agent server and three Angular apps that talk to it.

- **Mastra** defines and runs the agents and their server-side tools.
- **AG-UI** is the event protocol between the agents and the apps, sent as server-sent events.
- **CopilotKit** provides the Angular chat UI, and lets the agent call functions and render components in the browser.

```text
Angular app (CopilotKit chat)  ── AG-UI over HTTP ──>  ai-server (Mastra)  ──>  OpenAI
localhost:4200                                         localhost:4111
```

## Frontend projects

### `my-app`

The starting point: a chat page with the smallest useful examples. The agent can switch between the light and dark theme (`setTheme`, a frontend tool) and answer with a card (`infoCard`, a component rendered in the chat).

### `expense-tracker`

Tracks expenses and monthly budgets per category, by form or by chat. The agent can read, add and update expenses, set budgets, and show a spending chart. It also introduces agent context (the agent knows which month is on screen) and human in the loop (the user confirms before an expense is deleted).

### `meal-planner`

Plans one dinner per day from saved recipes and what is in the fridge, and works out the shopping list. The agent proposes a plan that the user can accept in full, in part, or not at all. It has its own agent, which can also look up recipes on [TheMealDB](https://www.themealdb.com) through a server-side tool.

`expense-tracker` and `meal-planner` keep their data in the browser's `localStorage`.

## Agent server

`ai-server` exposes each agent at `POST /ag-ui/:agentId`:

| Agent | Used by | Server-side tools |
| --- | --- | --- |
| `assistant` | `my-app`, `expense-tracker` | `currentDate` |
| `mealPlanner` | `meal-planner` | `currentDate`, `findRecipeIdeas` |

The `assistant` instructions are now written for the expense tracker, so in `my-app` it still behaves like an expense assistant.

## Running it

You need Node.js 22.13 or later, pnpm, and an OpenAI API key.

1. Create `ai-server/.env`:

   ```bash
   OPENAI_API_KEY=your-key
   ```

2. Start the server:

   ```bash
   cd ai-server
   pnpm install
   pnpm dev
   ```

3. In another terminal, start one of the apps:

   ```bash
   cd expense-tracker # or my-app, meal-planner
   pnpm install
   pnpm start
   ```

4. Open <http://localhost:4200>.

Run one app at a time: they all use port 4200, and the server only accepts browser requests from that origin.

## Where to look

| Concept | File |
| --- | --- |
| Agent definition | `ai-server/src/mastra/agents/` |
| AG-UI endpoint | `ai-server/src/mastra/routes/ag-ui.ts` |
| Connecting an app to an agent | `*/src/app/app.config.ts` |
| Frontend tool | `my-app/src/app/ai/set-theme.tool.ts` |
| Component rendered in the chat | `my-app/src/app/ai/info-card.ts` |
| Agent context | `expense-tracker/src/app/ai/expense-tools.ts` |
| Human in the loop | `expense-tracker/src/app/ai/delete-approval.ts`, `meal-planner/src/app/ai/plan-proposal.ts` |

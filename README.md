# my-ai-app

A learning repo for building AI chat apps with [AG-UI](https://docs.ag-ui.com), [CopilotKit](https://docs.copilotkit.ai) and [Mastra](https://mastra.ai/docs). It has one agent server and four Angular apps that talk to it.

- **Mastra** defines and runs the agents and their server-side tools.
- **AG-UI** is the event protocol between the agents and the apps, sent as server-sent events.
- **CopilotKit** provides the Angular chat UI, and lets the agent call functions and render components in the browser.
- **A2UI** is a format the agent uses to design whole screens, such as forms and overviews, that the app renders in the chat. Only `trip-planner` uses it.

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

### `trip-planner`

Plans the stops of a trip per day and part of the day, within a budget. The agent suggests stops that the user ticks before they are added, and proposes a new order that the user can apply or refuse. It checks the weather with [Open-Meteo](https://open-meteo.com) through a server-side tool, which needs no API key and covers the next 15 days.

It also introduces A2UI: the agent designs its own screens from a catalog of components, which includes the app's own `DayPlan`. A button on such a screen can scroll the plan to a day, or send a form back to the agent. The app has a light and a dark theme, which the chat and these screens share.

`expense-tracker`, `meal-planner` and `trip-planner` keep their data in the browser's `localStorage`.

## Agent server

`ai-server` exposes each agent at `POST /ag-ui/:agentId`:

| Agent | Used by | Server-side tools |
| --- | --- | --- |
| `assistant` | `my-app`, `expense-tracker` | `currentDate` |
| `mealPlanner` | `meal-planner` | `currentDate`, `findRecipeIdeas` |
| `tripPlanner` | `trip-planner` | `currentDate`, `getForecast`, `showScreen` |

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
   cd expense-tracker # or my-app, meal-planner, trip-planner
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
| Human in the loop | `expense-tracker/src/app/ai/delete-approval.ts`, `meal-planner/src/app/ai/plan-proposal.ts`, `trip-planner/src/app/ai/suggest-stops.ts` |
| A2UI catalog | `trip-planner/src/app/a2ui/trip-ui.ts` (app), `ai-server/src/mastra/a2ui/trip-catalog.ts` (server) |
| A2UI screen tool | `ai-server/src/mastra/tools/show-screen.ts` |
| Light and dark theme | `trip-planner/src/styles.css`, `trip-planner/src/app/theme.ts` |

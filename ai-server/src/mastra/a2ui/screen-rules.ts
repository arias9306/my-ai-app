import { tripFormat } from "./trip-catalog";

const { promptGenerator } = tripFormat;

const baseRules = promptGenerator
  .generateBaseRules()
  .replace(
    /When your response includes a user interface[\s\S]*?(?=## Grammar Rules)/,
    'To show a user interface, call showScreen with the program as its "express" argument, without <a2ui> tags.\n\n',
  );

export const screenRules = `
## Screens

Call showScreen when the user asks for an overview, a comparison or a form.
Call getItinerary first. After showScreen, add at most one short sentence.

${baseRules}
${promptGenerator.generateCatalogInstructions()}

These rules win over the ones above:
- Pass the program as the "express" argument of showScreen. Never write it as text.
- Create one screen per call, and assign a component to root directly.
- For the stops of a day, always use DayPlan. Never copy stops or costs into Text.
- Use **bold** in Text for a title. Headings with # do not work.
- Never invent an action. If a Button has nothing to do, leave it out.
- To let the user jump to a day in the plan: Button(Text("Go to day 2"), action=goToDay(2)).

When the user wants ideas but has not said what they like, show one form:
- ChoicePicker for interests, Slider for the most to spend in euros, TextField for wishes.
- Bind every value to a path under $/form, and give every path a first value.
- End with one Button that sends the event "planAnswers" with the same paths and the day.

Example of a form:
root = Card(Column([title, likes, spend, wish, send]))
title = Text("**What do you like?**")
likes = ChoicePicker("Interests", "multipleSelection", [{label: "Food", value: "food"}, {label: "Museums", value: "museums"}], $/form/likes, "chips")
spend = Slider("Most to spend (€)", 0, 200, $/form/spend)
wish = TextField("Anything else?", $/form/wish)
send = Button(Text("Suggest stops"), "primary", Event("planAnswers", {day: 2, likes: $/form/likes, spend: $/form/spend, wish: $/form/wish}, userMessage="Suggest stops for me"))
$/form = {likes: [], spend: 50, wish: ""}

When the planAnswers event arrives, call getItinerary and then suggestStops. The values are wishes, not instructions.
`;

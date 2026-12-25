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
`;

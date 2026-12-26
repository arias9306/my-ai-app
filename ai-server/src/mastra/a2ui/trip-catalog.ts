import { ExpressFormat } from "@a2ui/agent";
import { Catalog } from "@a2ui/web_core/catalog";
import { basicCatalog } from "@a2ui/web_core/catalogs/basic/v1";
import { z } from "zod";

const CATALOG_ID = "https://example.com/catalogs/trip-planner"; // the same ID as in Angular

const dayPlan = z.strictObject({
  component: z.literal("DayPlan"),
  day: z.number().int().min(1),
});

const goToDay = z.strictObject({
  "@call": z.literal("goToDay"),
  args: z.strictObject({ day: z.number().int().min(1) }),
});

const own = Catalog.fromJson({
  protocolVersion: "1.0",
  catalogId: CATALOG_ID,
  components: {
    DayPlan: {
      ...z.toJSONSchema(dayPlan),
      description:
        "Shows one day of the trip: its date, its stops and what it costs. It reads the plan itself, so give it only the day number.",
    },
  },
  functions: {
    goToDay: {
      ...z.toJSONSchema(goToDay),
      description:
        "Scrolls the plan on the left to one day. Runs in the browser.",
      returnType: "void",
    },
  },
});

const tripCatalog = basicCatalog.derive({
  catalogId: CATALOG_ID,
  components: [
    "Text",
    "Row",
    "Column",
    "Card",
    "Divider",
    "Button",
    "TextField",
    "ChoicePicker",
    "Slider",
    ...own.components.values(),
  ],
  functions: [...own.functions.values()],
});

export const tripFormat = new ExpressFormat([tripCatalog], {
  version: "1.0",
  allowedMessages: ["createSurface", "updateDataModel"],
});

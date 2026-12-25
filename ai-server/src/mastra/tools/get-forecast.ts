import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const placesSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string(),
        country: z.string().optional(),
        latitude: z.number(),
        longitude: z.number(),
      }),
    )
    .optional(),
});

const forecastSchema = z.object({
  daily: z.object({
    time: z.array(z.string()),
    temperature_2m_max: z.array(z.number().nullable()),
    precipitation_probability_max: z.array(z.number().nullable()),
  }),
});

async function getJson(
  url: string,
  params: Record<string, string>,
): Promise<unknown> {
  const response = await fetch(`${url}?${new URLSearchParams(params)}`);
  const body = await response.json();
  if (!response.ok) {
    throw new Error(
      body.reason ?? `The weather service answered ${response.status}`,
    );
  }
  return body;
}

export const getForecastTool = createTool({
  id: "getForecast",
  description:
    "Returns the daily weather forecast for a city: highest temperature in °C and chance of rain in %. Works only for dates up to 15 days from today.",
  inputSchema: z.object({
    city: z.string().describe('City name, such as "Lisbon"'),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
  }),
  execute: async ({ city, startDate, endDate }) => {
    try {
      const places = placesSchema.parse(
        await getJson("https://geocoding-api.open-meteo.com/v1/search", {
          name: city,
          count: "1",
        }),
      );
      const place = places.results?.[0];
      if (!place) {
        return { error: `No city found called ${city}` };
      }

      const { daily } = forecastSchema.parse(
        await getJson("https://api.open-meteo.com/v1/forecast", {
          latitude: String(place.latitude),
          longitude: String(place.longitude),
          daily: "temperature_2m_max,precipitation_probability_max",
          timezone: "auto",
          start_date: startDate,
          end_date: endDate,
        }),
      );

      return {
        place: [place.name, place.country].filter(Boolean).join(", "),
        days: daily.time.map((date, i) => ({
          date,
          maxTemperature: daily.temperature_2m_max[i],
          rainChance: daily.precipitation_probability_max[i],
        })),
      };
    } catch (error) {
      return {
        error:
          error instanceof Error
            ? error.message
            : "The forecast is not available",
      };
    }
  },
});

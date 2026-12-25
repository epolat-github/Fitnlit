import moment from "moment";

import {
  GraphDataEntry,
  MeasurementKey,
  TrackingEntry,
} from "../types/trackings.type";

export type MeasurementUnit = "cm" | "kg";

export const MEASUREMENTS: Record<
  MeasurementKey,
  { label: string; unit: MeasurementUnit }
> = {
  WEIGHT: { label: "Kilo", unit: "kg" },
  WAIST: { label: "Bel", unit: "cm" },
  CHEST: { label: "Göğüs", unit: "cm" },
  HIPS: { label: "Kalça", unit: "cm" },
  ARM: { label: "Kol", unit: "cm" },
  TIGHT: { label: "Baldır", unit: "cm" },
};

export const MEASUREMENT_KEYS = Object.keys(MEASUREMENTS) as MeasurementKey[];

/** Reads "72.5" as well as "72,5"; returns null when there is no value. */
export const parseMeasurement = (value?: string | number | null) => {
  if (value === undefined || value === null || value === "") return null;

  const parsed = Number(String(value).trim().replace(",", "."));

  return Number.isFinite(parsed) ? parsed : null;
};

export const formatNumber = (value: number) => String(value).replace(".", ",");

export const formatStatValue = (
  unit: MeasurementUnit,
  value?: string | number | null,
) => {
  const parsed = parseMeasurement(value);

  // nobody measures 0, it only means there is no value
  if (!parsed) return "-";

  return `${formatNumber(parsed)} ${unit}`;
};

/** "-6,7 kg" when the value went down, "+1,2 cm" when it went up. */
export const formatChange = (
  unit: MeasurementUnit,
  from: number,
  to: number,
) => {
  const change = Number((to - from).toFixed(2));

  if (change === 0) return `0 ${unit}`;

  return `${change > 0 ? "+" : "-"}${formatNumber(Math.abs(change))} ${unit}`;
};

/**
 * All values of one measurement, the oldest first. Starts with the first entry
 * that has the measurement; the API repeats the last value for later entries
 * without it.
 */
export const getMeasurementHistory = (
  entries: GraphDataEntry[],
  key: MeasurementKey,
) =>
  entries.flatMap((entry) => {
    const value = parseMeasurement(entry[key]);

    // nobody measures 0, it only means there is no value
    return value ? [value] : [];
  });

/**
 * One entry for each day, with its last weight. The newest comes first, as in
 * the API. The details are also of a whole day and have its last values.
 */
export const getDailyEntries = (entries: TrackingEntry[]) =>
  entries.filter(
    ({ date }, index) => index === 0 || date !== entries[index - 1].date,
  );

/** What a whole tick stands for: more for a wide range, so that it fits. */
export const getTickStep = (history: number[], maxSteps: number) => {
  const range = Math.max(...history) - Math.min(...history);

  return 10 ** Math.ceil(Math.log10(Math.max(range / maxSteps, 1)));
};

/** "Bugün", "2 Ekim", or "2 Ekim 2025" for another year. */
export const formatShortEntryDate = (date: string) => {
  const day = moment(date, "YYYY-MM-DD");
  const today = moment();

  if (day.isSame(today, "day")) return "Bugün";

  return day.format(day.isSame(today, "year") ? "D MMMM" : "D MMMM YYYY");
};

export const formatEntryDate = (date: string) => {
  return moment(date, "YYYY-MM-DD").format("DD MMMM YYYY");
};

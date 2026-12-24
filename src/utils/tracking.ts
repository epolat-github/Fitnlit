import moment from "moment";

import { GraphDataEntry, MeasurementKey } from "../types/trackings.type";

export type MeasurementUnit = "cm" | "kg";

/** Reads "72.5" as well as "72,5"; returns null when there is no value. */
export const parseMeasurement = (value?: string | number | null) => {
  if (value === undefined || value === null || value === "") return null;

  const parsed = Number(String(value).trim().replace(",", "."));

  return Number.isFinite(parsed) ? parsed : null;
};

const formatNumber = (value: number) => String(value).replace(".", ",");

export const formatStatValue = (
  unit: MeasurementUnit,
  value?: string | number | null,
) => {
  const parsed = parseMeasurement(value);

  // nobody measures 0, it only means there is no value
  if (!parsed) return "-";

  return `${formatNumber(parsed)} ${unit}`;
};

/** The API sends "start - current", people read the change the other way. */
export const formatDifference = (unit: MeasurementUnit, value?: string) => {
  const parsed = parseMeasurement(value);

  if (parsed === null) return "-";
  if (parsed === 0) return `0 ${unit}`;

  return `${parsed > 0 ? "-" : "+"}${formatNumber(Math.abs(parsed))} ${unit}`;
};

/**
 * Chart values of one measurement, or null when it was never entered. Entries
 * from before its first value use that value, because the chart would draw
 * missing ones as 0.
 */
export const getChartValues = (
  entries: GraphDataEntry[],
  key: MeasurementKey,
) => {
  const values = entries.map((entry) => parseMeasurement(entry[key]));
  const firstValue = values.find((value) => value !== null);

  if (firstValue === undefined || firstValue === null) return null;

  return values.map((value) => value ?? firstValue);
};

export const formatEntryDate = (date: string) => {
  return moment(date, "YYYY-MM-DD").format("DD MMMM YYYY");
};

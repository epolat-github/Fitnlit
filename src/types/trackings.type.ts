export type MeasurementKey =
  | "ARM"
  | "CHEST"
  | "HIPS"
  | "TIGHT"
  | "WAIST"
  | "WEIGHT";

/** A measurement that was never entered comes as an empty string. */
export type GraphDataEntry = Record<MeasurementKey, number | string> & {
  EntryNumber: number;
};

export interface TrackingEntry {
  date: string;
  weight: string;
}

export interface Trackings {
  allEntries: TrackingEntry[];
  graphData: GraphDataEntry[];
  summary: Record<
    `start${MeasurementKey}` | `difference${MeasurementKey}`,
    string
  >;
}

export enum MEASUREMENT_TYPES {
  CHEST = 1,
  WAIST = 2,
  HIPS = 3,
  ARM = 4,
  TIGHT = 5,
  WEIGHT = 6,
  FRONT = 7,
  BACK = 8,
  SIDE = 9,
}

export interface NewEntryTracking {
  type: MEASUREMENT_TYPES;
  value: string;
}

export interface NewEntryBody {
  userId: string;
  trackings: NewEntryTracking[];
}

export interface EntryDetailSingleValue {
  type: MEASUREMENT_TYPES;
  value: string;
}

export interface EntryDetails {
  trackingMetaResponseDTOs: EntryDetailSingleValue[];
}

interface GraphDataEntry {
  ARM: number;
  CHEST: number;
  HIPS: number;
  TIGHT: number;
  WAIST: number;
  WEIGHT: number;
  EntryNumber: number;
}

export interface Trackings {
  allEntries: { date: string; weight: string }[];
  graphData: GraphDataEntry[];
  summary: {
    differenceARM: string;
    differenceCHEST: string;
    differenceHIPS: string;
    differenceTIGHT: string;
    differenceWAIST: string;
    differenceWEIGHT: string;
    startARM: string;
    startCHEST: string;
    startHIPS: string;
    startTIGHT: string;
    startWAIST: string;
    startWEIGHT: string;
  };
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

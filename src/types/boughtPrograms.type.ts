/** A program of the user. Only one of them is selected at a time. */
export interface BoughtProgram {
  id: number;
  /** The program in the catalog. */
  programId: number;
  programName: string;
  programImage: string;
  /** How many weeks the program takes. */
  programWeek: number;
  isSelected: boolean;
  /** The first day of the program, DD.MM.YYYY. */
  exersiceIntervalStart: string;
}

export interface BoughtProgramsResponse {
  totalRecord: number;
  boughtPrograms: BoughtProgram[];
}

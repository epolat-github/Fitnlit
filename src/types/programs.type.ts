export interface ProgramCategory {
  id: number;
  name: string;
  image: string;
  programCount: number;
}

export interface Program {
  id: number;
  name: string;
  description: string;
  image: string;
  price: number;
  /** How many weeks it takes. */
  week: number;
}

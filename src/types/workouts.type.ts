export interface ProgramCategory {
  id: number;
  name: string;
  image: string;
}

export interface WorkoutExercise {
  exersiceId: number;
  exersiceName: string;
  description: string | null;
  /** The name of its video. */
  fileName: string | null;
  setCount?: number | null;
  /** In one set: "12", "8-12" for a range or "12-10-8" when each set differs. */
  reps?: string | null;
  /** Of one set, for an exercise that is held instead of repeated. */
  durationSeconds?: number | null;
  /**
   * Free text next to the numbers above, or instead of them: "5 dakika sabit
   * tempo".
   */
  note: string | null;
  /** In seconds, after the exercise. */
  rest: number;
  exersiceEquipments: string[];
}

export interface WorkoutDay {
  /** YYYY-MM-DD */
  date: string;
  isToday: boolean;
  /** Null before the program starts. */
  programDay: number | null;
  isCompleted: boolean;
  /** How many exercises are done, counted from the first one. */
  successExersiceIndex: number;
  /** Empty on a rest day. */
  boughtProgramDetailDTOs: WorkoutExercise[];
}

/** From Monday to Sunday, empty when the user has no program. */
export interface WorkoutPlanResponse {
  userBoughtProgramResponseDTO: WorkoutDay[];
}

export interface CompleteWorkoutRequest {
  /** The selected program when it is left out. */
  boughtProgramId?: number;
  /** Only today is accepted. */
  date: string;
  /** The number of exercises that are done, or 0 to complete the whole day. */
  index: number;
}

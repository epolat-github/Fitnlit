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
  /** Sets and repeats, as written in the panel. */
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

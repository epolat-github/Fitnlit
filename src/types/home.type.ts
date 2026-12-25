import { GOAL } from "./goals.type";

/**
 * Today's nutrition also comes with this answer, but without the food the user
 * adds by hand, so it is read from the weekly goals instead.
 */
export interface HomeResponse {
  selectedBoughtProgramId: number | null;
  /** Empty when the user has no program. */
  workoutName: string;
  /** Counted from the start of the program. Null without a started program. */
  currentProgramDay: number | null;
  workoutDayCount: number;
  /** On how many days each goal was reached. */
  achievedGoalDTOs: { goalType: GOAL; count: number }[];
}

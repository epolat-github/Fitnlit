import { WorkoutDay } from "../types/workouts.type";

export const isExerciseDone = (day: WorkoutDay, exerciseIndex: number) =>
  day.isCompleted || exerciseIndex < day.successExersiceIndex;

export const getDoneCount = ({
  isCompleted,
  successExersiceIndex,
  boughtProgramDetailDTOs: exercises,
}: WorkoutDay) =>
  isCompleted
    ? exercises.length
    : Math.min(successExersiceIndex, exercises.length);

/** 90 -> "1 dk 30 sn dinlenme" */
export const formatRest = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return [minutes && `${minutes} dk`, rest && `${rest} sn`, "dinlenme"]
    .filter(Boolean)
    .join(" ");
};

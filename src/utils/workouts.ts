import moment from "moment";

import { WorkoutDay, WorkoutExercise } from "../types/workouts.type";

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

/** 90 -> "1 dk 30 sn" */
export const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  return [minutes && `${minutes} dk`, rest && `${rest} sn`]
    .filter(Boolean)
    .join(" ");
};

/** 90 -> "1 dk 30 sn dinlenme" */
export const formatRest = (seconds: number) =>
  `${formatDuration(seconds)} dinlenme`;

/** False when the trainer has only written a note. */
export const hasWorkFields = ({
  setCount,
  reps,
  durationSeconds,
}: WorkoutExercise) => !!setCount || !!reps || !!durationSeconds;

/** "3 set x 12 tekrar · Son set tükenene kadar" */
export const getWorkText = ({
  setCount,
  reps,
  durationSeconds,
  note,
}: WorkoutExercise) => {
  const work = [
    setCount && `${setCount} set`,
    reps && `${reps} tekrar`,
    durationSeconds && formatDuration(durationSeconds),
  ]
    .filter(Boolean)
    .join(" x ");

  return [work, note].filter(Boolean).join(" · ");
};

/** 90 -> "1:30" */
export const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Where the user is in a program, from its first day (DD.MM.YYYY). */
export const getProgramStatus = (startDate: string, weekCount?: number) => {
  const start = moment(startDate, "DD.MM.YYYY");
  const dayCount = moment().startOf("day").diff(start, "days");

  if (dayCount < 0) return `Başlangıç: ${start.format("D MMMM")}`;

  const isOver = !!weekCount && dayCount >= weekCount * 7;
  const week = isOver
    ? "Süresi doldu"
    : `${Math.floor(dayCount / 7) + 1}. hafta`;

  return weekCount ? `${week} · ${weekCount} haftalık program` : week;
};

/** For a day (YYYY-MM-DD) before the start of the program. */
export const getNotStartedText = (date: string) =>
  moment(date).isBefore(moment(), "day")
    ? "Program başlamamıştı"
    : "Program henüz başlamadı";

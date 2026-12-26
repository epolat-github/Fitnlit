import { ApiError } from "../types/general.type";
import { ProgramCategory } from "../types/programs.type";
import {
  CompleteWorkoutRequest,
  WorkoutPlanResponse,
} from "../types/workouts.type";
import { decodeAccessToken } from "../utils/auth";
import { request } from "../utils/fetch";

/** A video can be 20 MB. */
const VIDEO_TIMEOUT_MS = 2 * 60 * 1000;

export const getAllProgramCategory = (token: string) =>
  request<ProgramCategory[]>("/ProgramCategory/GetAll", { token });

/** The workouts of this week in the selected program, from Monday to Sunday. */
export const getWorkoutPlan = (token: string) => {
  const { id } = decodeAccessToken(token);

  // 0 stands for the selected program
  return request<WorkoutPlanResponse>(
    `/BoughtProgram/WeeklyProgramByUserIdAndProgramId?UserId=${id}&ProgramId=0`,
    { token },
  );
};

export const completeWorkout = (body: CompleteWorkoutRequest, token: string) =>
  request<ApiError>("/BoughtProgram/Complete", {
    method: "POST",
    body: { ...body, programId: 0, userId: decodeAccessToken(token).id },
    token,
  });

export const getExerciseVideo = (fileName: string, token: string) =>
  request<{ fileBase64: string }>("/Exersice/DownloadVideoByName", {
    method: "POST",
    body: { fileName },
    token,
    timeoutMs: VIDEO_TIMEOUT_MS,
  });

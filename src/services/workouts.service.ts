import { ProgramCategory } from "../types/workouts.type";
import { request } from "../utils/fetch";

export const getAllProgramCategory = (token: string) =>
  request<ProgramCategory[]>("/ProgramCategory/GetAll", { token });

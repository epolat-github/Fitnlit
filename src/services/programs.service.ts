import { ProgramDetails, ProgramListItem } from "../types/programs.type";
import { request } from "../utils/fetch";

export const getProgramsByCategory = (token: string, categoryId: number) =>
  request<ProgramListItem[]>(
    `/Program/GetProgramsByCategoryId?Id=${categoryId}`,
    { token },
  );

export const getProgramDetails = (token: string, programId: number) =>
  request<ProgramDetails>(`/Program/FindWithoutDetailById?Id=${programId}`, {
    token,
  });

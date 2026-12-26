import { BoughtProgramsResponse } from "../types/boughtPrograms.type";
import { Program } from "../types/programs.type";
import { request } from "../utils/fetch";

export const getProgramsByCategory = (token: string, categoryId: number) =>
  request<Program[]>(`/Program/GetProgramsByCategoryId?Id=${categoryId}`, {
    token,
  });

export const getProgramDetails = (token: string, programId: number) =>
  request<Program>(`/Program/FindWithoutDetailById?Id=${programId}`, {
    token,
  });

/** The programs of the user, the API leaves out those of the others. */
export const getBoughtPrograms = async (token: string) => {
  const { boughtPrograms } = await request<BoughtProgramsResponse>(
    "/BoughtProgram/GetAllWithCustomSearch",
    {
      method: "POST",
      body: { customSearchDTO: { searchCriteriaList: [], isLazyLoad: false } },
      token,
    },
  );

  // The latest one first. The API has no fixed order: a program would change
  // its place in the list after it has been selected.
  return [...boughtPrograms].sort((a, b) => b.id - a.id);
};

export const selectBoughtProgram = (boughtProgramId: number, token: string) =>
  request<{ boughtProgramId: number }>("/BoughtProgram/Select", {
    method: "POST",
    body: { boughtProgramId },
    token,
  });

import { skipToken, useQuery, useQueryClient } from "@tanstack/react-query";

import useToken from "../hooks/useToken";
import {
  getProgramDetails,
  getProgramsByCategory,
} from "../services/programs.service";
import { getAllProgramCategory } from "../services/workouts.service";
import { Program } from "../types/programs.type";
import { CATALOG_CACHE } from "../utils/queryClient";

export const useProgramCategories = () => {
  const token = useToken();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: ["programs", "categories"],
    queryFn: token ? () => getAllProgramCategory(token) : skipToken,
  });
};

const getCategoryKey = (categoryId: number) => [
  "programs",
  "category",
  categoryId,
];

export const useProgramsByCategory = (categoryId: number) => {
  const token = useToken();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: getCategoryKey(categoryId),
    queryFn: token ? () => getProgramsByCategory(token, categoryId) : skipToken,
  });
};

/** Opens with what the list of the category already knows about the program. */
export const useProgramDetails = (programId: number, categoryId: number) => {
  const token = useToken();
  const queryClient = useQueryClient();
  const categoryKey = getCategoryKey(categoryId);

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: ["programs", "detail", programId],
    queryFn: token ? () => getProgramDetails(token, programId) : skipToken,
    initialData: () =>
      queryClient
        .getQueryData<Program[]>(categoryKey)
        ?.find(({ id }) => id === programId),
    initialDataUpdatedAt: () =>
      queryClient.getQueryState(categoryKey)?.dataUpdatedAt,
  });
};

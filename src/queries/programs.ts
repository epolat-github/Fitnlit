import { skipToken, useQuery } from "@tanstack/react-query";

import useToken from "../hooks/useToken";
import {
  getProgramDetails,
  getProgramsByCategory,
} from "../services/programs.service";
import { getAllProgramCategory } from "../services/workouts.service";
import { CATALOG_CACHE } from "../utils/queryClient";

export const useProgramCategories = () => {
  const token = useToken();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: ["programs", "categories"],
    queryFn: token ? () => getAllProgramCategory(token) : skipToken,
  });
};

export const useProgramsByCategory = (categoryId: number) => {
  const token = useToken();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: ["programs", "category", categoryId],
    queryFn: token ? () => getProgramsByCategory(token, categoryId) : skipToken,
  });
};

export const useProgramDetails = (programId: number) => {
  const token = useToken();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: ["programs", "detail", programId],
    queryFn: token ? () => getProgramDetails(token, programId) : skipToken,
  });
};

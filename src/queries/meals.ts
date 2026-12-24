import { skipToken, useQuery } from "@tanstack/react-query";

import useToken from "../hooks/useToken";
import {
  getMealById,
  getMealCategories,
  getMealsByCategory,
} from "../services/meals.service";
import { CATALOG_CACHE } from "../utils/queryClient";

export const useMealCategories = () => {
  const token = useToken();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: ["meals", "categories"],
    queryFn: token ? () => getMealCategories(token) : skipToken,
  });
};

export const useMealsByCategory = (categoryId: number) => {
  const token = useToken();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: ["meals", "category", categoryId],
    queryFn: token ? () => getMealsByCategory(token, categoryId) : skipToken,
  });
};

export const useMeal = (mealId: number) => {
  const token = useToken();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: ["meals", "detail", mealId],
    queryFn: token ? () => getMealById(token, mealId) : skipToken,
  });
};

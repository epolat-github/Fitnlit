import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { GOALS_KEY } from "./goals";
import { HOME_KEY } from "./home";
import useSessionUser from "./useSessionUser";
import { completeMeal, getMealPlan } from "../services/meals.service";
import { CompleteMealRequest, MealPlanResponse } from "../types/meals.type";
import { CATALOG_CACHE } from "../utils/queryClient";

export const MEAL_PLAN_KEY = "mealPlan";

/**
 * Kept as long as the catalog: the answer holds the photo of every meal of the
 * week and takes several megabytes.
 */
export const useMealPlan = ({ isEnabled }: { isEnabled: boolean }) => {
  const { token, userId } = useSessionUser();

  return useQuery({
    ...CATALOG_CACHE,
    queryKey: [MEAL_PLAN_KEY, userId],
    queryFn: token ? () => getMealPlan(token) : skipToken,
    enabled: isEnabled,
  });
};

export const useCompleteMeal = () => {
  const { token } = useSessionUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CompleteMealRequest) =>
      completeMeal(body, token as string),
    // marked here instead of loading the whole week again
    onSuccess: (_, { mealProgramRelId, date }) => {
      queryClient.setQueriesData<MealPlanResponse>(
        { queryKey: [MEAL_PLAN_KEY] },
        (plan) =>
          plan && {
            ...plan,
            weeklyMealResponseDTOs: plan.weeklyMealResponseDTOs.map((day) =>
              day.date !== date
                ? day
                : {
                    ...day,
                    weeklyMealDetailResponseDTOs:
                      day.weeklyMealDetailResponseDTOs.map((meal) =>
                        meal.mealProgramRelId === mealProgramRelId
                          ? { ...meal, isEaten: true }
                          : meal,
                      ),
                  },
            ),
          },
      );
    },
    // the server may have saved it before the answer was lost
    onError: () => {
      queryClient.invalidateQueries({ queryKey: [MEAL_PLAN_KEY] });
    },
    // an eaten meal counts towards the goals
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [GOALS_KEY] });
      queryClient.invalidateQueries({ queryKey: [HOME_KEY] });
    },
  });
};

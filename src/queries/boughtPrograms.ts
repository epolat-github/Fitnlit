import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { GOALS_KEY } from "./goals";
import { HOME_KEY } from "./home";
import { MEAL_PLAN_KEY } from "./mealPlan";
import useSessionUser from "./useSessionUser";
import { WORKOUT_PLAN_KEY } from "./workoutPlan";
import {
  getBoughtPrograms,
  selectBoughtProgram,
} from "../services/programs.service";

const BOUGHT_PROGRAMS_KEY = "boughtPrograms";

export const useBoughtPrograms = () => {
  const { token, userId } = useSessionUser();

  return useQuery({
    queryKey: [BOUGHT_PROGRAMS_KEY, userId],
    queryFn: token ? () => getBoughtPrograms(token) : skipToken,
  });
};

/** Is pending until Home shows the new program. */
export const useSelectProgram = () => {
  const { token } = useSessionUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (boughtProgramId: number) =>
      selectBoughtProgram(boughtProgramId, token as string),
    onSuccess: async () => {
      const plans = [[WORKOUT_PLAN_KEY], [MEAL_PLAN_KEY]];

      // an answer that is still on its way belongs to the old program
      await Promise.all(
        [...plans, [HOME_KEY], [GOALS_KEY]].map((queryKey) =>
          queryClient.cancelQueries({ queryKey }),
        ),
      );

      // Emptied and not only refreshed: the old days must not be seen, or be
      // marked as done, until the new ones are there.
      plans.forEach((queryKey) => {
        queryClient.resetQueries({ queryKey });
      });

      await Promise.all(
        [[HOME_KEY], [GOALS_KEY], [BOUGHT_PROGRAMS_KEY]].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      );
    },
    // the server may have saved it before the answer was lost
    onError: () => {
      [
        [BOUGHT_PROGRAMS_KEY],
        [HOME_KEY],
        [GOALS_KEY],
        [WORKOUT_PLAN_KEY],
        [MEAL_PLAN_KEY],
      ].forEach((queryKey) => {
        queryClient.invalidateQueries({ queryKey });
      });
    },
  });
};

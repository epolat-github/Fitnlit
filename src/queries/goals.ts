import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { HOME_KEY } from "./home";
import useSessionUser from "./useSessionUser";
import { getGoals, updateGoal } from "../services/goals.service";
import { UpdateGoalRequest } from "../types/goals.type";

const GOALS_KEY = "goals";

export const useGoals = () => {
  const { token, userId } = useSessionUser();

  return useQuery({
    queryKey: [GOALS_KEY, userId],
    queryFn: token ? () => getGoals(token) : skipToken,
  });
};

export const useUpdateGoal = () => {
  const { token } = useSessionUser();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: Omit<UpdateGoalRequest, "userId">) =>
      updateGoal(body, token as string),
    // after a failure too: the server may have saved it before the answer was lost
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [GOALS_KEY] });
      // counts the reached goals
      queryClient.invalidateQueries({ queryKey: [HOME_KEY] });
    },
  });
};

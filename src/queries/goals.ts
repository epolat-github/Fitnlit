import {
  queryOptions,
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { HOME_KEY } from "./home";
import useSessionUser from "./useSessionUser";
import { getGoals, updateGoal } from "../services/goals.service";
import { UpdateGoalRequest } from "../types/goals.type";

export const GOALS_KEY = "goals";

type SessionUser = ReturnType<typeof useSessionUser>;

export const goalsQuery = (
  token: SessionUser["token"],
  userId: SessionUser["userId"],
) =>
  queryOptions({
    queryKey: [GOALS_KEY, userId],
    queryFn: token ? () => getGoals(token) : skipToken,
  });

export const useGoals = () => {
  const { token, userId } = useSessionUser();

  return useQuery(goalsQuery(token, userId));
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

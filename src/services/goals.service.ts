import { ApiError } from "../types/general.type";
import { GoalsResponse, UpdateGoalRequest } from "../types/goals.type";
import { decodeAccessToken } from "../utils/auth";
import { request } from "../utils/fetch";

export const getGoals = (token: string) => {
  const { id } = decodeAccessToken(token);

  return request<GoalsResponse>(`/UserGoalRel/WeeklyUserGoal?UserId=${id}`, {
    token,
  });
};

export const updateGoal = (
  body: Omit<UpdateGoalRequest, "userId">,
  token: string,
) =>
  request<ApiError>("/UserGoalRel/Upsert", {
    method: "POST",
    body: { ...body, userId: decodeAccessToken(token).id },
    token,
  });

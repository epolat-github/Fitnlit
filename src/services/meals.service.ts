import { ApiError } from "../types/general.type";
import {
  CompleteMealRequest,
  Meal,
  MealCategory,
  MealListItem,
  MealPlanResponse,
} from "../types/meals.type";
import { decodeAccessToken } from "../utils/auth";
import { request } from "../utils/fetch";

export const getMealCategories = (token: string) =>
  request<MealCategory[]>("/MealCategory/GetAll", { token });

export const getMealsByCategory = (token: string, categoryId: number) =>
  request<MealListItem[]>(`/Meal/GetMealsByCategoryId?Id=${categoryId}`, {
    token,
  });

export const getMealById = (token: string, mealId: number) =>
  request<Meal>(`/Meal/FindMealById?Id=${mealId}`, { token });

/** The meals of this week, from Monday to Sunday. */
export const getMealPlan = (token: string) => {
  const { id } = decodeAccessToken(token);

  return request<MealPlanResponse>(
    `/UserMealDetail/FindWeeklyUserMealDetail?UserId=${id}`,
    { token },
  );
};

export const completeMeal = (body: CompleteMealRequest, token: string) =>
  request<ApiError>("/UserMealDetail/Complete", {
    method: "POST",
    body: { ...body, userId: decodeAccessToken(token).id },
    token,
  });

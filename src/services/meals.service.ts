import { Meal, MealCategory, MealListItem } from "../types/meals.type";
import { request } from "../utils/fetch";

export const getMealCategories = (token: string) =>
  request<MealCategory[]>("/MealCategory/GetAll", { token });

export const getMealsByCategory = (token: string, categoryId: number) =>
  request<MealListItem[]>(`/Meal/GetMealsByCategoryId?Id=${categoryId}`, {
    token,
  });

export const getMealById = (token: string, mealId: number) =>
  request<Meal>(`/Meal/FindMealById?Id=${mealId}`, { token });

/** A meal of the plan on one day. The same meal can be on several days. */
export interface PlannedMeal {
  /** The meal itself. */
  id: number;
  /** Its place in the plan. */
  mealProgramRelId: number;
  isEaten: boolean;
  name: string;
  /** Ready to use as an image source, with the "data:" prefix. */
  fileBase64: string;
  totalKcal: number;
  protein: number;
  carbohydrate: number;
  fat: number;
  fibre: number;
}

export interface MealPlanDay {
  /** YYYY-MM-DD */
  date: string;
  isToday: boolean;
  /** Null before the program starts. */
  programDay: number | null;
  weeklyMealDetailResponseDTOs: PlannedMeal[];
}

/** Empty when the user has no program. */
export interface MealPlanResponse {
  weeklyMealResponseDTOs: MealPlanDay[];
}

export interface CompleteMealRequest {
  boughtProgramId: number;
  mealProgramRelId: number;
  /** Only today is accepted. */
  date: string;
}

export interface MealCategory {
  id: number;
  name: string;
  image: string;
}

export interface MealListItem {
  id: number;
  name: string;
  image: string;
}

export interface Ingredient {
  id: number;
  gr: number;
  name: string;
}
export interface Meal {
  id: number;
  fileBase64: string;
  name: string;
  protein: number;
  carbohydrate: number;
  fat: number;
  fibre: number;
  fileName: string;
  mealCategoryIds: number[];
  recepie: string;
  totalKcal: number;
  mealIngredientRequestDTO: Ingredient[];
}

/** What a list already knows about a meal, to open its details at once. */
export interface MealPreview {
  name: string;
  fileBase64: string;
  /** The recipe lists do not have it. */
  nutrition?: Pick<
    Meal,
    "totalKcal" | "protein" | "carbohydrate" | "fat" | "fibre"
  >;
}

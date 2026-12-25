import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import moment from "moment";
import { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";

import DaySelector from "../../../components/DaySelector";
import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import MealItem from "../../../components/Meals/MealItem";
import NutritionGoalsSection from "../../../components/NutritionGoalsSection";
import QueryFallback from "../../../components/QueryFallback";
import RecipesButton from "../../../components/RecipesButton";
import RefreshableScrollView from "../../../components/RefreshableScrollView";
import MealsSkeleton from "../../../components/Skeletons/MealsSkeleton";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { MealsStackNavigationType } from "../../../navigation/MealsStackNavigator";
import { useGoals } from "../../../queries/goals";
import { useHome } from "../../../queries/home";
import { useCompleteMeal, useMealPlan } from "../../../queries/mealPlan";
import { colors, spacing } from "../../../theme";
import { MealPlanDay, PlannedMeal } from "../../../types/meals.type";
import { generateNutritionGoalData } from "../../../utils/nutrition";

const BACKGROUND_COLOR = "#F9F9FA";

const sheetStyle = {
  backgroundColor: BACKGROUND_COLOR,
  flex: 0.8,
  borderTopLeftRadius: 25,
  borderTopRightRadius: 25,
};

const getEmptyMessage = (hasProgram: boolean, day?: MealPlanDay) => {
  if (!hasProgram) return "Aktif programınız yok";
  if (day && day.programDay === null) return "Programınız henüz başlamamıştı";

  return "Bu gün için planlanmış öğün yok";
};

const Meals = () => {
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<MealsStackNavigationType<"Meals">>();
  const { showSnackbar } = useSnackbarContext();

  const { data: plan, error: planError, refetch: refetchPlan } = useMealPlan();
  const { data: goals, error: goalsError, refetch: refetchGoals } = useGoals();
  const { data: home } = useHome();
  const { mutateAsync: completeMeal, isPending } = useCompleteMeal();

  // moment starts from sunday
  const [selectedDayIndex, setSelectedDayIndex] = useState(
    (moment().day() + 6) % 7,
  );

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <RecipesButton
          onPress={() => navigation.navigate("RecipesStackNavigator")}
        />
      ),
    });
  }, [navigation]);

  const refresh = async () => {
    const results = await Promise.all([refetchPlan(), refetchGoals()]);
    const error = results.find((result) => result.error)?.error;

    if (error) showSnackbar(error.message, { variant: "error" });
  };

  const markAsEaten = async (meal: PlannedMeal, date: string) => {
    try {
      await completeMeal({
        // 0 stands for the selected program
        boughtProgramId: home?.selectedBoughtProgramId ?? 0,
        mealProgramRelId: meal.mealProgramRelId,
        date,
      });

      showSnackbar("Afiyet olsun! Öğün hedeflerinize eklendi.", {
        variant: "success",
        // the checkbox is drawn with its own
        hasHaptics: false,
      });
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    }
  };

  // the API has no way to take it back
  const confirmEaten = (meal: PlannedMeal, date: string) => {
    Alert.alert(
      "Bu öğünü yediniz mi?",
      `${meal.name} (${meal.totalKcal} kcal) bugünkü hedeflerinize eklenecek. Bu işlem geri alınamaz.`,
      [
        { text: "Vazgeç", style: "cancel" },
        { text: "Yedim", onPress: () => markAsEaten(meal, date) },
      ],
    );
  };

  const pressEaten = (meal: PlannedMeal, day: MealPlanDay) => {
    // the API only accepts today's meals
    if (!day.isToday) {
      showSnackbar("Yalnızca bugünün öğünlerini işaretleyebilirsiniz.", {
        variant: "warning",
      });
      return;
    }

    if (!isPending) confirmEaten(meal, day.date);
  };

  const renderContent = () => {
    if (!plan || !goals) {
      return (
        <View style={sheetStyle}>
          <QueryFallback
            error={planError ?? goalsError}
            onRetry={() => {
              if (!plan) refetchPlan();
              if (!goals) refetchGoals();
            }}
            loader={<MealsSkeleton />}
          />
        </View>
      );
    }

    const { nutrition } = goals;

    const nutritionGoalData = generateNutritionGoalData({
      calorieGoal: nutrition.totalCal,
      currentCalorie: nutrition.tkcal[selectedDayIndex],
      carbGoal: nutrition.totalCarbonhydrate,
      currentCarb: nutrition.carbonhydrate[selectedDayIndex],
      fatGoal: nutrition.totalFat,
      currentFat: nutrition.fat[selectedDayIndex],
      proteinGoal: nutrition.totalProtein,
      currentProtein: nutrition.protein[selectedDayIndex],
      fibreGoal: nutrition.totalFibre,
      currentFibre: nutrition.fibre[selectedDayIndex],
    });

    const days = plan.weeklyMealResponseDTOs;
    const day = days[selectedDayIndex];
    const meals = day?.weeklyMealDetailResponseDTOs ?? [];
    const isFuture = selectedDayIndex > days.findIndex((d) => d.isToday);

    return (
      <RefreshableScrollView
        onRefresh={refresh}
        contentKey={selectedDayIndex}
        style={sheetStyle}
        contentContainerStyle={{
          backgroundColor: BACKGROUND_COLOR,
          paddingBottom: spacing.large,
          gap: spacing.large,
        }}
      >
        <View
          style={{
            paddingHorizontal: spacing.medium,
            paddingVertical: spacing.large,
            backgroundColor: "#fff",
          }}
        >
          <NutritionGoalsSection data={nutritionGoalData} showCurrentCalorie />
        </View>

        <View style={{ gap: spacing.large, paddingHorizontal: spacing.medium }}>
          {meals.length === 0 && (
            <Text
              style={{
                color: "gray",
                textAlign: "center",
                paddingVertical: spacing.large,
              }}
            >
              {getEmptyMessage(days.length > 0, day)}
            </Text>
          )}

          {meals.map((meal, index) => (
            <MealItem
              key={`meal-${day.date}-${meal.mealProgramRelId}`}
              meal={meal}
              index={index}
              showIsEatenCheckbox={!isFuture}
              onEatenPress={
                meal.isEaten ? undefined : () => pressEaten(meal, day)
              }
              onPress={() =>
                navigation.navigate("MealDetails", {
                  mealId: meal.id,
                  preview: {
                    name: meal.name,
                    fileBase64: meal.fileBase64,
                    nutrition: {
                      totalKcal: meal.totalKcal,
                      protein: meal.protein,
                      carbohydrate: meal.carbohydrate,
                      fat: meal.fat,
                      fibre: meal.fibre,
                    },
                  },
                })
              }
            />
          ))}
        </View>
      </RefreshableScrollView>
    );
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.secondary,
      }}
    >
      <FocusAwareStatusBar style="light" animated />
      <View
        style={{
          backgroundColor: colors.secondary,
          flex: 0.2,
          paddingTop: headerHeight,
          justifyContent: "center",
        }}
      >
        <DaySelector
          selectedDayIndex={selectedDayIndex}
          changeSelectedDayIndex={setSelectedDayIndex}
        />
      </View>

      {renderContent()}
    </View>
  );
};

export default Meals;

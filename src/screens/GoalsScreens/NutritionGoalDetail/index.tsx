import GoalDetailLayout from "../../../components/Goals/GoalDetailLayout";
import WeekAverage from "../../../components/Goals/WeekAverage";
import NutritionGoalsSection from "../../../components/NutritionGoalsSection";
import useGoalDay from "../../../hooks/useGoalDay";
import { useGoals } from "../../../queries/goals";
import { GoalsResponse } from "../../../types/goals.type";
import { getWeekAverage } from "../../../utils/goals";
import { generateNutritionGoalData } from "../../../utils/nutrition";

const NutritionGoalDetail = () => {
  const { data: goals } = useGoals();
  const { nutrition } = goals as GoalsResponse;

  const { todayIndex, dayIndex, setDayIndex } = useGoalDay();

  const nutritionGoalData = generateNutritionGoalData({
    calorieGoal: nutrition.totalCal,
    currentCalorie: nutrition.tkcal[dayIndex],
    carbGoal: nutrition.totalCarbonhydrate,
    currentCarb: nutrition.carbonhydrate[dayIndex],
    fatGoal: nutrition.totalFat,
    currentFat: nutrition.fat[dayIndex],
    proteinGoal: nutrition.totalProtein,
    currentProtein: nutrition.protein[dayIndex],
    fibreGoal: nutrition.totalFibre,
    currentFibre: nutrition.fibre[dayIndex],
  });

  // a day above the goal counts as reached, it does not make up for others
  const reachedPercentages = nutrition.tkcal.map((calories) =>
    nutrition.totalCal > 0
      ? Math.min((calories / nutrition.totalCal) * 100, 100)
      : 0,
  );

  return (
    <GoalDetailLayout dayIndex={dayIndex} onDayChange={setDayIndex}>
      <NutritionGoalsSection data={nutritionGoalData} showCurrentCalorie />

      <WeekAverage
        title="Bu hafta kalori hedefinize ortalama ulaşma oranınız:"
        value={`%${Math.round(getWeekAverage(reachedPercentages, todayIndex))}`}
      />
    </GoalDetailLayout>
  );
};

export default NutritionGoalDetail;

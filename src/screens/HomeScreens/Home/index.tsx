import { useNavigation } from "@react-navigation/native";
import moment from "moment";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import ActiveProgramCard from "../../../components/Home/ActiveProgramCard";
import GoalTrackingSection from "../../../components/Home/GoalTrackingSection";
import NumberOverviewSection from "../../../components/Home/NumberOverviewSection";
import NutritionGoalsSection from "../../../components/NutritionGoalsSection";
import QueryFallback from "../../../components/QueryFallback";
import RefreshableScrollView from "../../../components/RefreshableScrollView";
import HomeSkeleton from "../../../components/Skeletons/HomeSkeleton";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useAppSelector } from "../../../hooks/useAppSelector";
import usePreloadTabs from "../../../hooks/usePreloadTabs";
import { HomeStackNavigationType } from "../../../navigation/HomeStackNavigator";
import { useBoughtPrograms } from "../../../queries/boughtPrograms";
import { useGoals } from "../../../queries/goals";
import { useHome } from "../../../queries/home";
import { selectProfile } from "../../../slices/authSlice";
import { spacing } from "../../../theme";
import { generateNutritionGoalData } from "../../../utils/nutrition";

const Home = () => {
  const user = useAppSelector(selectProfile);
  const navigation = useNavigation<HomeStackNavigationType<"Home">>();

  const { showSnackbar } = useSnackbarContext();

  const { data: home, error: homeError, refetch: refetchHome } = useHome();
  const {
    data: goals,
    dataUpdatedAt: goalsUpdatedAt,
    error: goalsError,
    refetch: refetchGoals,
  } = useGoals();

  useEffect(() => {
    if (!user) {
      navigation.setOptions({ title: `Merhaba!` });
      return;
    }

    const { firstName } = user;

    navigation.setOptions({ title: `Merhaba, ${firstName}!` });
  }, [navigation, user]);

  // Loaded before the sheet is opened: it is as high as its content and would
  // otherwise grow while it is still rising.
  const { data: programs, refetch: loadPrograms } = useBoughtPrograms();
  const [isOpeningPrograms, setIsOpeningPrograms] = useState(false);

  const navigateToProgramSelector = async () => {
    if (!programs) {
      setIsOpeningPrograms(true);
      // never fails, the sheet itself shows the error
      await loadPrograms({ cancelRefetch: false });
      setIsOpeningPrograms(false);

      // the user went to another screen in the meantime
      if (!navigation.isFocused()) return;
    }

    navigation.navigate("ProgramSelector");
  };

  usePreloadTabs(!!home && !!goals);

  const refresh = async () => {
    const results = await Promise.all([refetchHome(), refetchGoals()]);
    const error = results.find((result) => result.error)?.error;

    if (error) showSnackbar(error.message, { variant: "error" });
  };

  if (!home || !goals) {
    return (
      <>
        <FocusAwareStatusBar style="dark" />
        <QueryFallback
          error={homeError ?? goalsError}
          onRetry={() => {
            if (!home) refetchHome();
            if (!goals) refetchGoals();
          }}
          loader={<HomeSkeleton />}
        />
      </>
    );
  }

  // The day the values were read on. This screen stays open overnight, and the
  // new day only counts once its values have arrived.
  const todayIndex = (moment(goalsUpdatedAt).day() + 6) % 7;

  const { nutrition } = goals;

  const nutritionGoalData = generateNutritionGoalData({
    calorieGoal: nutrition.totalCal,
    currentCalorie: nutrition.tkcal[todayIndex],
    carbGoal: nutrition.totalCarbonhydrate,
    currentCarb: nutrition.carbonhydrate[todayIndex],
    fatGoal: nutrition.totalFat,
    currentFat: nutrition.fat[todayIndex],
    proteinGoal: nutrition.totalProtein,
    currentProtein: nutrition.protein[todayIndex],
    fibreGoal: nutrition.totalFibre,
    currentFibre: nutrition.fibre[todayIndex],
  });

  const achievedGoalCount = home.achievedGoalDTOs.reduce(
    (total, { count }) => total + count,
    0,
  );

  return (
    <RefreshableScrollView
      onRefresh={refresh}
      contentContainerStyle={{
        paddingHorizontal: spacing.medium,
      }}
    >
      <FocusAwareStatusBar style="dark" />
      <NumberOverviewSection
        currentProgramDay={home.currentProgramDay}
        workoutDayCount={home.workoutDayCount}
        achievedGoalCount={achievedGoalCount}
      />
      <ActiveProgramCard
        onChangePress={navigateToProgramSelector}
        name={home.workoutName}
        isLoading={isOpeningPrograms}
      />

      {/* Nutrition Goals Section */}
      <View
        style={{
          marginVertical: spacing.large,
          gap: spacing.large,
        }}
      >
        <Text
          style={{
            color: "#2E3342",
            fontWeight: "bold",
            fontSize: 18,
          }}
        >
          Beslenme Hedefleri
        </Text>

        <NutritionGoalsSection data={nutritionGoalData} showCurrentCalorie />
      </View>

      <View
        style={{
          gap: spacing.large,
        }}
      >
        <Text
          style={{
            color: "#2E3342",
            fontWeight: "bold",
            fontSize: 18,
          }}
        >
          Günlük Hedef Takibi
        </Text>
        <GoalTrackingSection
          water={goals.water[todayIndex]}
          step={goals.step[todayIndex]}
          sleep={goals.sleep[todayIndex]}
          onWaterPress={() => navigation.navigate("WaterGoalDetail")}
          onStepPress={() => navigation.navigate("StepGoalDetail")}
          onSleepPress={() => navigation.navigate("SleepGoalDetail")}
        />
      </View>
    </RefreshableScrollView>
  );
};

export default Home;

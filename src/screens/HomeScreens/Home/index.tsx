import { useNavigation } from "@react-navigation/native";
import { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";

import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import ActiveProgramCard from "../../../components/Home/ActiveProgramCard";
import GoalTrackingSection from "../../../components/Home/GoalTrackingSection";
import NumberOverviewSection from "../../../components/Home/NumberOverviewSection";
import NutritionGoalsSection from "../../../components/NutritionGoalsSection";
import { useAppSelector } from "../../../hooks/useAppSelector";
import { HomeStackNavigationType } from "../../../navigation/HomeStackNavigator";
import { selectProfile } from "../../../slices/authSlice";
import { spacing } from "../../../theme";
import { NutritionGoalData } from "../../../types/nutrition.type";
import { generateNutritionGoalData } from "../../../utils/nutrition";

const Home = () => {
  const user = useAppSelector(selectProfile);
  const navigation = useNavigation<HomeStackNavigationType<"Home">>();

  useEffect(() => {
    if (!user) {
      navigation.setOptions({ title: `Merhaba!` });
      return;
    }

    const { firstName } = user;

    navigation.setOptions({ title: `Merhaba, ${firstName}!` });
  }, [navigation, user]);

  const navigateToProgramSelector = () => {
    navigation.navigate("ProgramSelector");
  };

  const generateRandom = (min: number, max: number) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  const nutritionGoalData: NutritionGoalData = generateNutritionGoalData({
    calorieGoal: 2500,
    currentCalorie: generateRandom(500, 2500),
    carbGoal: 180,
    currentCarb: generateRandom(10, 180),
    fatGoal: 150,
    currentFat: generateRandom(10, 150),
    proteinGoal: 120,
    currentProtein: generateRandom(10, 120),
    fibreGoal: 200,
    currentFibre: generateRandom(10, 200),
  });

  return (
    <ScrollView
      contentContainerStyle={{
        paddingHorizontal: spacing.medium,
      }}
    >
      <FocusAwareStatusBar style="dark" />
      <NumberOverviewSection />
      <ActiveProgramCard
        onChangePress={navigateToProgramSelector}
        name="Glute Burning Heavy Workout"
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

        <NutritionGoalsSection data={nutritionGoalData} />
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
        <GoalTrackingSection />
      </View>
    </ScrollView>
  );
};

export default Home;

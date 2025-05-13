import { useNavigation } from "@react-navigation/native";
import { useEffect } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import Button from "../../../components/Button";
import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import ActiveProgramCard from "../../../components/Home/ActiveProgramCard";
import GoalTrackingSection from "../../../components/Home/GoalTrackingSection";
import NumberOverviewSection from "../../../components/Home/NumberOverviewSection";
import NutritionGoalsSection from "../../../components/NutritionGoalsSection";
import { useAppSelector } from "../../../hooks/useAppSelector";
import { NUTRITION_GOALS_DATA } from "../../../mockupData";
import { HomeStackNavigationType } from "../../../navigation/HomeStackNavigator";
import { selectProfile } from "../../../slices/authSlice";
import { spacing } from "../../../theme";

const Home = () => {
  const user = useAppSelector(selectProfile);
  const navigation = useNavigation<HomeStackNavigationType<"Home">>();

  useEffect(() => {
    if (!user) {
      navigation.setOptions({ title: `Hello, Millie!` });
      return;
    }

    const { firstName } = user;

    navigation.setOptions({ title: `Hello, ${firstName}` });
  }, [navigation, user]);

  const navigateToProgramSelector = () => {
    navigation.navigate("ProgramSelector");
  };

  return (
    <ScrollView
      contentContainerStyle={{
        paddingHorizontal: spacing.medium,
      }}
    >
      <FocusAwareStatusBar style="dark" />
      <NumberOverviewSection />
      <ActiveProgramCard onChangePress={navigateToProgramSelector} />
      <Button
        text="Programs"
        onPress={() => navigation.navigate("ProgramsStack")}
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
          Nutrition Goals
        </Text>

        {/* <NutritionGoalsSection data={NUTRITION_GOALS_DATA} /> */}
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
          Goal Tracking
        </Text>
        <GoalTrackingSection />
      </View>
    </ScrollView>
  );
};

export default Home;

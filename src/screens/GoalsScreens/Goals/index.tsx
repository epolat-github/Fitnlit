import { useNavigation } from "@react-navigation/native";
import { Dimensions, ScrollView, Text, View } from "react-native";

import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import GoalItem from "../../../components/GoalItem";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonList from "../../../components/SkeletonList";
import {
  GoalsStackNavigationType,
  GoalsStackParamList,
} from "../../../navigation/GoalsStackNavigator";
import { useGoals } from "../../../queries/goals";
import { spacing } from "../../../theme";

const Goals = () => {
  const navigation = useNavigation<GoalsStackNavigationType<"Goals">>();

  const { data: goals, error, refetch } = useGoals();

  const onCardPress = (to: Exclude<keyof GoalsStackParamList, "Goals">) => {
    navigation.navigate(to);
  };

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: spacing.medium,
      }}
    >
      <FocusAwareStatusBar style="dark" animated />

      <Text
        style={{
          color: "gray",
          paddingVertical: spacing.medium,
        }}
      >
        İşte hedeflerin! Fit&Lit ile birlikte neleri başardığını takip
        edebilirsin!
      </Text>

      {!goals ? (
        <QueryFallback
          error={error}
          onRetry={refetch}
          loader={
            <SkeletonList
              count={4}
              style={{
                height: 120,
              }}
              contentContainerStyle={{
                gap: spacing.medium,
                paddingVertical: spacing.medium,
                paddingHorizontal: 0,
              }}
            />
          }
        />
      ) : (
        <ScrollView
          style={{
            flex: 1,
            flexDirection: "column",
          }}
          contentContainerStyle={{
            justifyContent: "center",
            gap: spacing.medium,
            paddingVertical: spacing.medium,
          }}
          showsVerticalScrollIndicator={false}
        >
          <GoalItem
            index={0}
            title="Su Tüketimi"
            image={require("../../../../assets/images/shared/water-with-lemon.png")}
            onPress={() => onCardPress("WaterGoalDetail")}
            titleStyle={{
              fontSize: 20,
              fontWeight: "500",
            }}
          />
          <GoalItem
            index={1}
            title="Adım Sayısı"
            image={require("../../../../assets/images/shared/step-count.png")}
            onPress={() => onCardPress("StepGoalDetail")}
            titleStyle={{
              fontSize: 20,
              fontWeight: "500",
            }}
          />
          <GoalItem
            index={2}
            title="Uyku Takibi"
            image={require("../../../../assets/images/shared/bed.png")}
            onPress={() => onCardPress("SleepGoalDetail")}
            titleStyle={{
              fontSize: 20,
              fontWeight: "500",
            }}
          />
          <GoalItem
            index={3}
            title="Beslenme Verileri"
            image={require("../../../../assets/images/shared/nutrition.png")}
            onPress={() => onCardPress("NutritionGoalDetail")}
            titleStyle={{
              fontSize: 20,
              fontWeight: "500",
            }}
          />
        </ScrollView>
      )}
    </View>
  );
};

export default Goals;

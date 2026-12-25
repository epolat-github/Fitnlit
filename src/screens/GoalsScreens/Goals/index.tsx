import { useNavigation } from "@react-navigation/native";
import moment from "moment";
import { ScrollView, Text, View } from "react-native";

import FocusAwareStatusBar from "../../../components/FocusAwareStatusBar";
import GoalProgressCard, {
  GOAL_CARD_HEIGHT,
} from "../../../components/Goals/GoalProgressCard";
import QueryFallback from "../../../components/QueryFallback";
import SkeletonList from "../../../components/SkeletonList";
import { GoalsStackNavigationType } from "../../../navigation/GoalsStackNavigator";
import { useGoals } from "../../../queries/goals";
import { spacing } from "../../../theme";

const Goals = () => {
  const navigation = useNavigation<GoalsStackNavigationType<"Goals">>();

  const { data: goals, dataUpdatedAt, error, refetch } = useGoals();

  // the day the values were read on, the week starts on monday
  const todayIndex = (moment(dataUpdatedAt).day() + 6) % 7;

  const cards = goals
    ? ([
        {
          screen: "WaterGoalDetail",
          title: "Su Tüketimi",
          values: goals.water,
          target: goals.totalWater,
          unit: "ml",
          image: require("../../../../assets/images/shared/water-with-lemon.png"),
        },
        {
          screen: "StepGoalDetail",
          title: "Adım Sayısı",
          values: goals.step,
          target: goals.totalStep,
          unit: "adım",
          image: require("../../../../assets/images/shared/step-count.png"),
        },
        {
          screen: "SleepGoalDetail",
          title: "Uyku Takibi",
          values: goals.sleep,
          target: goals.totalSleep,
          unit: "saat",
          image: require("../../../../assets/images/shared/bed.png"),
        },
        {
          screen: "NutritionGoalDetail",
          title: "Beslenme Verileri",
          values: goals.nutrition.tkcal,
          target: goals.nutrition.totalCal,
          unit: "kcal",
          image: require("../../../../assets/images/shared/nutrition.png"),
        },
      ] as const)
    : [];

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
                height: GOAL_CARD_HEIGHT,
                borderRadius: 16,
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
          // keeps the end of the page above the floating tab bar on iOS
          contentInsetAdjustmentBehavior="automatic"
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
          {cards.map((card, index) => (
            <GoalProgressCard
              key={card.screen}
              index={index}
              title={card.title}
              value={card.values[todayIndex]}
              target={card.target}
              unit={card.unit}
              image={card.image}
              onPress={() => navigation.navigate(card.screen)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
};

export default Goals;

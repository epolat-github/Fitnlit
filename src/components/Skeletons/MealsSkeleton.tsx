import { View } from "react-native";

import NutritionGoalsSkeleton from "./NutritionGoalsSkeleton";
import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

/** The sheet of the Meals screen: the day's goals and the meal cards. */
const MealsSkeleton = () => (
  <View style={{ flex: 1, gap: spacing.large, overflow: "hidden" }}>
    <View
      style={{
        paddingHorizontal: spacing.medium,
        paddingVertical: spacing.large,
        backgroundColor: "#fff",
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
      }}
    >
      <NutritionGoalsSkeleton />
    </View>

    <View style={{ gap: spacing.large, paddingHorizontal: spacing.medium }}>
      {[0, 1, 2, 3].map((index) => (
        <View
          key={`meal-${index}`}
          style={{
            flexDirection: "row",
            gap: spacing.medium,
            padding: 6,
            backgroundColor: "#fff",
            borderRadius: spacing.medium,
          }}
        >
          <SkeletonLoader
            style={{ width: 112, height: 116, borderRadius: spacing.small }}
          />
          <View
            style={{
              flex: 1,
              justifyContent: "space-between",
              paddingVertical: 6,
              paddingRight: 6,
            }}
          >
            <View style={{ gap: spacing.tiny }}>
              <SkeletonLoader
                style={{ width: "60%", height: 18, borderRadius: spacing.tiny }}
              />
              <SkeletonLoader
                style={{ width: 64, height: 16, borderRadius: spacing.tiny }}
              />
            </View>
            <View style={{ gap: spacing.small }}>
              <SkeletonLoader style={{ height: 6, borderRadius: 3 }} />
              <SkeletonLoader
                style={{ height: 14, borderRadius: spacing.tiny }}
              />
            </View>
          </View>
        </View>
      ))}
    </View>
  </View>
);

export default MealsSkeleton;

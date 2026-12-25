import { View } from "react-native";

import NutritionGoalsSkeleton from "./NutritionGoalsSkeleton";
import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

const titleStyle = {
  width: 160,
  height: 22,
  borderRadius: spacing.tiny,
};

const HomeSkeleton = () => (
  <View style={{ paddingHorizontal: spacing.medium }}>
    {/* stats */}
    <View style={{ flexDirection: "row", paddingVertical: spacing.large }}>
      {[0, 1, 2].map((index) => (
        <View
          key={`stat-${index}`}
          style={{ flex: 1, alignItems: "center", gap: spacing.small }}
        >
          <SkeletonLoader
            style={{ width: 36, height: 26, borderRadius: spacing.tiny }}
          />
          <SkeletonLoader
            style={{
              width: "70%",
              height: 14,
              marginBottom: 22,
              borderRadius: spacing.tiny,
            }}
          />
        </View>
      ))}
    </View>

    {/* active program */}
    <SkeletonLoader style={{ height: 71, borderRadius: spacing.medium }} />

    <View style={{ marginVertical: spacing.large, gap: spacing.large }}>
      <SkeletonLoader style={titleStyle} />
      <NutritionGoalsSkeleton />
    </View>

    {/* water, step and sleep */}
    <View style={{ gap: spacing.large }}>
      <SkeletonLoader style={titleStyle} />
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {[0, 1, 2].map((index) => (
          <SkeletonLoader
            key={`goal-${index}`}
            style={{ flex: 0.3, height: 120, borderRadius: spacing.medium }}
          />
        ))}
      </View>
    </View>
  </View>
);

export default HomeSkeleton;

import { useWindowDimensions, View } from "react-native";

import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

/** Same layout as NutritionGoalsSection: the calorie bar and four rings. */
const NutritionGoalsSkeleton = () => {
  const { width } = useWindowDimensions();
  const ringSize = width * 0.2;

  return (
    <View style={{ gap: spacing.large }}>
      <View style={{ gap: spacing.small }}>
        <SkeletonLoader
          style={{
            width: "45%",
            height: 17,
            borderRadius: spacing.tiny,
            alignSelf: "center",
          }}
        />
        <SkeletonLoader style={{ height: 10, borderRadius: 5 }} />
      </View>

      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        {[0, 1, 2, 3].map((index) => (
          <View
            key={`ring-${index}`}
            style={{ alignItems: "center", gap: spacing.tiny }}
          >
            <SkeletonLoader
              style={{ width: 50, height: 17, borderRadius: spacing.tiny }}
            />
            <SkeletonLoader
              style={{
                width: ringSize,
                height: ringSize,
                borderRadius: ringSize / 2,
                borderWidth: 6,
                borderColor: "#E1E9EE",
                backgroundColor: "transparent",
              }}
            />
          </View>
        ))}
      </View>
    </View>
  );
};

export default NutritionGoalsSkeleton;

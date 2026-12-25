import { View } from "react-native";

import { spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

const EXERCISE_WIDTHS = [
  [150, 110, 130, 90],
  [120, 160, 100],
  [140, 100, 150, 120],
  [110, 150, 130],
];

/** The day cards of the Workouts screen with the names of their exercises. */
const WorkoutsSkeleton = () => (
  <View
    style={{
      flex: 1,
      gap: spacing.medium,
      overflow: "hidden",
      paddingHorizontal: spacing.medium,
      paddingVertical: spacing.large,
    }}
  >
    {EXERCISE_WIDTHS.map((widths, dayIndex) => (
      <View
        key={`day-${dayIndex}`}
        style={{
          padding: 16,
          gap: spacing.medium,
          backgroundColor: "#fff",
          borderRadius: 16,
        }}
      >
        <SkeletonLoader
          style={{ width: 120, height: 24, borderRadius: spacing.tiny }}
        />
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: spacing.small,
          }}
        >
          {widths.map((width, index) => (
            <SkeletonLoader
              key={`exercise-${index}`}
              style={{ width, height: 36, borderRadius: 10 }}
            />
          ))}
        </View>
      </View>
    ))}
  </View>
);

export default WorkoutsSkeleton;

import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors, spacing } from "../../../theme";

interface PartProps {
  isDone: boolean;
  isCurrent: boolean;
}

const Part: React.FC<PartProps> = ({ isDone, isCurrent }) => {
  const fill = useSharedValue(isDone ? 1 : 0);

  useEffect(() => {
    fill.value = withTiming(isDone ? 1 : 0, {
      duration: 350,
      easing: Easing.out(Easing.cubic),
    });
  }, [fill, isDone]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fill.value * 100}%`,
  }));

  return (
    <View style={[styles.part, isCurrent && styles.current]}>
      <Animated.View style={[styles.fill, fillStyle]} />
    </View>
  );
};

interface WorkoutProgressProps {
  total: number;
  doneCount: number;
  /** The exercise on the screen. */
  currentIndex?: number;
}

/** One part for every exercise of the day, filled when it is done. */
const WorkoutProgress: React.FC<WorkoutProgressProps> = ({
  total,
  doneCount,
  currentIndex,
}) => (
  <View
    style={styles.container}
    accessible
    accessibilityRole="progressbar"
    accessibilityLabel={`${total} egzersizden ${doneCount} tanesi yapıldı`}
  >
    {Array.from({ length: total }, (_, index) => (
      <Part
        key={`part-${index}`}
        isDone={index < doneCount}
        isCurrent={index === currentIndex}
      />
    ))}
  </View>
);

export default WorkoutProgress;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing.tiny,
  },
  part: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#E4E1EE",
    overflow: "hidden",
  },
  current: {
    backgroundColor: "#BDB2FA",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
});

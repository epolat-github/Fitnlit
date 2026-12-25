import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors, spacing } from "../../../theme";

/** Before the first part, where nothing is marked. */
const NO_MARK = -1;

const EASING = Easing.out(Easing.cubic);

interface PartProps {
  index: number;
  isDone: boolean;
  /** Where the mark is now, between two parts while it moves. */
  position: SharedValue<number>;
}

const Part: React.FC<PartProps> = ({ index, isDone, position }) => {
  const fill = useSharedValue(isDone ? 1 : 0);

  useEffect(() => {
    fill.value = withTiming(isDone ? 1 : 0, { duration: 450, easing: EASING });
  }, [fill, isDone]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${fill.value * 100}%`,
  }));

  // leaves this part on one side while it enters the next one on the other
  const markStyle = useAnimatedStyle(() => {
    const offset = Math.max(-1, Math.min(position.value - index, 1));

    return {
      opacity: Math.abs(offset) === 1 ? 0 : 1,
      transform: [{ translateX: `${offset * 100}%` }],
    };
  });

  return (
    <View style={styles.part}>
      <Animated.View style={[styles.mark, markStyle]} />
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
  currentIndex = NO_MARK,
}) => {
  const position = useSharedValue(currentIndex);

  useEffect(() => {
    position.value = withTiming(currentIndex, {
      duration: 450,
      easing: EASING,
    });
  }, [currentIndex, position]);

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`${total} egzersizden ${doneCount} tanesi yapıldı`}
    >
      {Array.from({ length: total }, (_, index) => (
        <Part
          key={`part-${index}`}
          index={index}
          isDone={index < doneCount}
          position={position}
        />
      ))}
    </View>
  );
};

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
  mark: {
    ...StyleSheet.absoluteFill,
    borderRadius: 3,
    backgroundColor: "#BDB2FA",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
});

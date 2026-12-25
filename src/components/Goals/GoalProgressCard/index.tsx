import { Image, ImageProps } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { spacing } from "../../../theme";
import { formatGoalValue } from "../../../utils/goals";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const GOAL_CARD_HEIGHT = 136;

interface GoalProgressCardProps {
  title: string;
  value: number;
  target: number;
  unit: string;
  image: ImageProps["source"];
  index: number;
  onPress: () => void;
}

/** Today's progress of a goal, over its photo. */
const GoalProgressCard: React.FC<GoalProgressCardProps> = ({
  title,
  value,
  target,
  unit,
  image,
  index,
  onPress,
}) => {
  const percentage =
    target > 0 ? Math.min(Math.round((value / target) * 100), 100) : 0;

  const scale = useSharedValue(1);
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      150,
      withTiming(percentage, {
        duration: 600,
        easing: Easing.out(Easing.cubic),
      }),
    );
  }, [percentage, progress]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const barStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  return (
    <Animated.View entering={FadeInDown.delay(index * 100 + 200)}>
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.97);
        }}
        onPressOut={() => {
          scale.value = withTiming(1);
        }}
        accessibilityRole="button"
        style={[styles.card, cardStyle]}
      >
        <Image
          source={image}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
        />
        {/* darker on the left, where the text is */}
        <LinearGradient
          colors={["rgba(20, 14, 50, 0.82)", "rgba(20, 14, 50, 0.35)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.percentage}>%{percentage}</Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.value}>
            {formatGoalValue(value)}
            <Text style={styles.target}>
              {` / ${formatGoalValue(target)} ${unit}`}
            </Text>
          </Text>

          <View style={styles.track}>
            <Animated.View style={[styles.bar, barStyle]} />
          </View>
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
};

export default GoalProgressCard;

const styles = StyleSheet.create({
  card: {
    height: GOAL_CARD_HEIGHT,
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  percentage: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  footer: {
    gap: spacing.small,
  },
  value: {
    color: "#fff",
    fontSize: 23,
    fontWeight: "bold",
  },
  target: {
    color: "#E6E2F5",
    fontSize: 14,
    fontWeight: "400",
  },
  track: {
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    overflow: "hidden",
  },
  bar: {
    height: "100%",
    borderRadius: 4,
    backgroundColor: "#fff",
  },
});

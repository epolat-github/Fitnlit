import { useEffect } from "react";
import { Pressable, PressableProps, StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useHaptics } from "../../hooks/useHaptics";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const PRESSED_SCALE = 0.97;

interface ScalePressableProps
  extends Omit<PressableProps, "style" | "onPressIn" | "onPressOut"> {
  style?: StyleProp<ViewStyle>;
  /** Presses itself once after this wait in ms, to show that it can be. */
  nudgeDelay?: number;
}

/**
 * A card that shrinks a little while it is held, like the goal cards, and gives
 * a light tick when it is pressed.
 */
const ScalePressable: React.FC<ScalePressableProps> = ({
  style,
  nudgeDelay,
  onPress,
  ...rest
}) => {
  const haptics = useHaptics();
  const scale = useSharedValue(1);

  useEffect(() => {
    if (nudgeDelay === undefined) return;

    scale.value = withDelay(
      nudgeDelay,
      withSequence(
        withTiming(PRESSED_SCALE, { duration: 220 }),
        withTiming(1, { duration: 320 }),
      ),
    );

    return () => {
      scale.value = withTiming(1);
    };
  }, [nudgeDelay, scale]);

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      // not on touch, scrolling the page over a card must stay silent
      onPress={(event) => {
        haptics.runNavigateHaptic();
        onPress?.(event);
      }}
      onPressIn={() => {
        scale.value = withTiming(PRESSED_SCALE);
      }}
      onPressOut={() => {
        scale.value = withTiming(1);
      }}
      style={[style, scaleStyle]}
    />
  );
};

export default ScalePressable;

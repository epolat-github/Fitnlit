import { useEffect } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedReaction,
  useSharedValue,
  withDelay,
  withTiming,
  ZoomIn,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { useHaptics } from "../../hooks/useHaptics";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const SIZE = 26;
// starts at the top and goes clockwise
const RING = "M13 1.5a11.5 11.5 0 1 1 0 23a11.5 11.5 0 1 1 0-23";
const RING_LENGTH = 72.3;
const TICK = "M8.5 13.4l3.1 3.1 6-6.6";
const TICK_LENGTH = 13.4;

const EASING = Easing.out(Easing.cubic);

interface CheckboxType {
  isChecked: boolean;
  color?: string;
  onPress?: () => void;
}

const Checkbox: React.FC<CheckboxType> = (props) => {
  const { onPress, isChecked, color = "green" } = props;

  const haptics = useHaptics();

  // how much of each line is drawn; already checked ones do not animate
  const ring = useSharedValue(isChecked ? 1 : 0);
  const tick = useSharedValue(isChecked ? 1 : 0);

  useEffect(() => {
    if (!isChecked) {
      ring.value = withTiming(0, { duration: 150 });
      tick.value = withTiming(0, { duration: 150 });
      return;
    }

    // the ring closes first, then the tick is drawn into it
    ring.value = withTiming(1, { duration: 400, easing: EASING });
    tick.value = withDelay(
      280,
      withTiming(1, { duration: 280, easing: EASING }),
    );
  }, [isChecked, ring, tick]);

  // Felt when a line looks finished, a little before the slow end of its curve.
  // There is no previous value on the first run, so opening the list is silent.
  useAnimatedReaction(
    () => ring.value > 0.97,
    (isClosed, wasClosed) => {
      if (wasClosed === false && isClosed)
        scheduleOnRN(haptics.runImpactHaptic, "Light");
    },
  );

  useAnimatedReaction(
    () => tick.value > 0.97,
    (isDrawn, wasDrawn) => {
      if (wasDrawn === false && isDrawn)
        scheduleOnRN(haptics.runImpactHaptic, "Medium");
    },
  );

  // hidden at 0, because the round line ends would leave a dot
  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_LENGTH * (1 - ring.value),
    strokeOpacity: ring.value > 0 ? 1 : 0,
  }));

  const tickProps = useAnimatedProps(() => ({
    strokeDashoffset: TICK_LENGTH * (1 - tick.value),
    strokeOpacity: tick.value > 0 ? 1 : 0,
  }));

  return (
    <Animated.View entering={ZoomIn}>
      <Pressable
        onPress={onPress}
        hitSlop={12}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isChecked, disabled: !onPress }}
      >
        {/* drawn as SVG: the icon font cuts off the edge of the circle */}
        <Svg width={SIZE} height={SIZE} viewBox="0 0 26 26" fill="none">
          <Circle
            cx={13}
            cy={13}
            r={11.5}
            stroke={color}
            strokeWidth={StyleSheet.hairlineWidth}
          />
          <AnimatedPath
            d={RING}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray={RING_LENGTH}
            animatedProps={ringProps}
          />
          <AnimatedPath
            d={TICK}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={TICK_LENGTH}
            animatedProps={tickProps}
          />
        </Svg>
      </Pressable>
    </Animated.View>
  );
};

export default Checkbox;

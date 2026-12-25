import { memo, useLayoutEffect, useMemo, useRef } from "react";
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  AnimatedStyle,
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { colors } from "../../../theme";
import { MeasurementKey } from "../../../types/trackings.type";
import {
  formatNumber,
  formatStatValue,
  getTickStep,
  MeasurementUnit,
} from "../../../utils/tracking";
import Pointer from "../Pointer";

interface TapeMeasureProps {
  /** The tape moves between values of one measurement, not to another one. */
  measurement: MeasurementKey;
  /** Every value the tape can move to, the first one is the start. */
  history: number[];
  value: number;
  unit: MeasurementUnit;
  /** For what is on the tape; the tape itself and its pointer stay. */
  contentStyle?: AnimatedStyle<ViewStyle>;
}

const TAPE_HEIGHT = 104;
const STEP_WIDTH = 22;
/** Longer tapes get bigger steps instead of more ticks. */
export const MAX_TAPE_STEPS = 60;
const START_LABEL_WIDTH = 160;
const LABEL_WIDTH = 60;
const INK = "#16151D";

/**
 * The same for every measurement, so it is drawn only once: painting it again
 * froze the screen while another measurement slid in.
 */
const Ticks = memo(({ count }: { count: number }) => {
  let wholeTicks = "";
  let halfTicks = "";

  for (let half = 0; half <= count * 2; half++) {
    const x = (half * STEP_WIDTH) / 2;

    if (half % 2 === 1) halfTicks += `M${x} 0V18`;
    else wholeTicks += `M${x} 0V${half % 4 === 0 ? 44 : 32}`;
  }

  return (
    <Svg width={count * STEP_WIDTH} height={TAPE_HEIGHT}>
      <Path d={wholeTicks} stroke="#fff" strokeWidth={2} />
      <Path d={halfTicks} stroke="#fff" strokeWidth={1.2} />
    </Svg>
  );
});

interface LabelsProps {
  first: number;
  step: number;
  count: number;
}

/** The numbers under every second whole tick. */
const Labels = memo(({ first, step, count }: LabelsProps) =>
  Array.from({ length: count / 2 }, (_, index) => (
    <Text
      key={index}
      style={[styles.label, { left: index * 2 * STEP_WIDTH - LABEL_WIDTH / 2 }]}
      allowFontScaling={false}
    >
      {formatNumber(first + index * 2 * step)}
    </Text>
  )),
);

/** A tape measure that moves under a pointer; the way from the start is dark. */
const TapeMeasure: React.FC<TapeMeasureProps> = ({
  measurement,
  history,
  value,
  unit,
  contentStyle,
}) => {
  const { width } = useWindowDimensions();

  const start = history[0];

  const { first, step, count } = useMemo(() => {
    const min = Math.min(...history);
    const max = Math.max(...history);
    const stepSize = getTickStep(history, MAX_TAPE_STEPS);
    // the tape must not end on the screen
    const margin = Math.ceil(width / 2 / STEP_WIDTH) + 1;
    // starts with a labeled tick, see Ticks
    const firstStep = Math.floor((min / stepSize - margin) / 2) * 2;
    const lastStep = Math.ceil(max / stepSize) + margin;

    return {
      first: firstStep * stepSize,
      step: stepSize,
      // rounded, so that most measurements share the same ticks
      count: Math.ceil((lastStep - firstStep) / 20) * 20,
    };
  }, [history, width]);

  const toX = (number: number) => ((number - first) / step) * STEP_WIDTH;

  const startX = toX(start);
  // the value and not its place, a new entry can make the tape start earlier
  const current = useSharedValue(value);
  const currentX = useDerivedValue(
    () => ((current.value - first) / step) * STEP_WIDTH,
  );

  const shownMeasurement = useRef(measurement);

  useLayoutEffect(() => {
    if (shownMeasurement.current !== measurement) {
      shownMeasurement.current = measurement;
      current.value = value;
      return;
    }

    current.value = withTiming(value, {
      duration: 350,
      easing: Easing.out(Easing.cubic),
    });
  }, [current, measurement, value]);

  const tapeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: width / 2 - currentX.value }],
  }));

  const distanceStyle = useAnimatedStyle(() => ({
    left: Math.min(startX, currentX.value),
    width: Math.abs(startX - currentX.value),
  }));

  // stays at the edge when the start itself is off the screen
  const startLabelStyle = useAnimatedStyle(() => {
    const x = width / 2 - currentX.value + startX - START_LABEL_WIDTH / 2;

    return {
      transform: [
        { translateX: Math.min(Math.max(x, 0), width - START_LABEL_WIDTH) },
      ],
    };
  });

  return (
    <View
      accessible
      accessibilityLabel={`Başlangıç ${formatStatValue(unit, start)}, seçili kayıt ${formatStatValue(unit, value)}`}
    >
      <View style={styles.window}>
        <View style={styles.tape}>
          <Animated.View style={[StyleSheet.absoluteFill, contentStyle]}>
            <Animated.View
              style={[styles.strip, { width: count * STEP_WIDTH }, tapeStyle]}
            >
              <Animated.View style={[styles.distance, distanceStyle]} />
              <Ticks count={count} />
              <Labels first={first} step={step} count={count} />
            </Animated.View>
          </Animated.View>
        </View>

        <Animated.View
          style={[StyleSheet.absoluteFill, contentStyle]}
          pointerEvents="none"
        >
          <Animated.View style={[styles.strip, styles.startStrip, tapeStyle]}>
            <View style={[styles.startLine, { left: startX - 1 }]} />
          </Animated.View>
        </Animated.View>

        <Pointer />
      </View>

      <Animated.View style={contentStyle}>
        <Animated.View style={[styles.startLabel, startLabelStyle]}>
          <Text style={styles.startText} numberOfLines={1}>
            Başlangıç {formatStatValue(unit, start)}
          </Text>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  window: {
    paddingTop: 16,
    paddingBottom: 12,
    overflow: "hidden",
  },
  tape: {
    height: TAPE_HEIGHT,
    backgroundColor: colors.primary,
    overflow: "hidden",
  },
  strip: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
  },
  label: {
    position: "absolute",
    top: 71,
    width: LABEL_WIDTH,
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  startStrip: {
    top: 16,
  },
  distance: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundColor: "#3B00B3",
  },
  startLine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: INK,
  },
  startLabel: {
    width: START_LABEL_WIDTH,
    marginTop: 4,
  },
  startText: {
    fontSize: 14,
    color: "#62606E",
    textAlign: "center",
  },
});

export default TapeMeasure;

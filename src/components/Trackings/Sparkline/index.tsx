import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const DRAW_DURATION = 900;
const PULSE_DURATION = 1400;
const PULSE_PAUSE = 2200;
/** How far the pulse grows, in radiuses of the dot. */
const PULSE_SCALE = 2.2;

interface SparklineProps {
  values: number[];
  width: number;
  height: number;
  color: string;
  dotColor: string;
  strokeWidth?: number;
  dotRadius?: number;
  /** Fills the area below the line, which then starts at the very left. */
  isFilled?: boolean;
  /** The line is drawn again when this changes, and hidden without it. */
  playKey?: number;
  /** Wait before the line is drawn, in ms. */
  delay?: number;
}

/**
 * The course of a measurement. The line draws itself, then the dot at its
 * latest value appears and pulses softly every few seconds.
 */
const Sparkline: React.FC<SparklineProps> = ({
  values,
  width,
  height,
  color,
  dotColor,
  strokeWidth = 2.5,
  dotRadius = 4,
  isFilled = false,
  playKey,
  delay = 0,
}) => {
  const drawn = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(drawn);
    cancelAnimation(pulse);
    drawn.value = 0;
    pulse.value = 0;

    if (playKey === undefined) return;

    drawn.value = withDelay(
      delay,
      withTiming(1, {
        duration: DRAW_DURATION,
        easing: Easing.inOut(Easing.cubic),
      }),
    );
    pulse.value = withDelay(
      delay + DRAW_DURATION + 400,
      withRepeat(
        withSequence(
          withTiming(1, {
            duration: PULSE_DURATION,
            easing: Easing.out(Easing.cubic),
          }),
          withDelay(PULSE_PAUSE, withTiming(0, { duration: 0 })),
        ),
        -1,
      ),
    );

    return () => {
      cancelAnimation(drawn);
      cancelAnimation(pulse);
    };
    // the delay only matters at the start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawn, playKey, pulse]);

  // the pulse needs its room inside the drawing, Android cuts off the rest
  const padding = dotRadius * PULSE_SCALE;
  // a fill that starts inside a card would have a hard edge
  const startX = isFilled ? 0 : padding;
  const min = Math.min(...values);
  const range = Math.max(...values) - min;

  const points = values.map((value, index) => ({
    x: startX + (index / (values.length - 1)) * (width - startX - padding),
    // values that never changed are drawn in the middle
    y:
      padding +
      (range === 0 ? 0.5 : 1 - (value - min) / range) * (height - 2 * padding),
  }));

  const xs = points.map(({ x }) => x);
  // how much of the line is drawn when it reaches each point
  const lengths: number[] = [];

  points.forEach(({ x, y }, index) => {
    const previous = points[index - 1];

    lengths.push(
      previous
        ? lengths[index - 1] + Math.hypot(x - previous.x, y - previous.y)
        : 0,
    );
  });

  const length = lengths.at(-1) ?? 0;

  const lineProps = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - drawn.value),
    // a round line cap is visible even without any length
    opacity: drawn.value > 0 ? 1 : 0,
  }));

  const dotProps = useAnimatedProps(() => ({
    r: dotRadius * interpolate(drawn.value, [0.97, 1], [0, 1], "clamp"),
  }));

  const pulseProps = useAnimatedProps(() => ({
    r: dotRadius * interpolate(pulse.value, [0, 1], [1, PULSE_SCALE]),
    opacity: drawn.value < 1 ? 0 : interpolate(pulse.value, [0, 1], [0.45, 0]),
  }));

  // the fill opens together with the tip of the line
  const fillStyle = useAnimatedStyle(() => ({
    width:
      drawn.value > 0 && xs.length > 1
        ? interpolate(length * drawn.value, lengths, xs, "clamp")
        : 0,
  }));

  const lastPoint = points.at(-1);

  // one value has no course
  if (points.length < 2 || !lastPoint) return null;

  const line = points
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`)
    .join(" ");

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {isFilled && (
        <Animated.View style={[styles.fill, { height }, fillStyle]}>
          <Svg width={width} height={height}>
            <Defs>
              <LinearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={color} stopOpacity={0.34} />
                <Stop offset="1" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            <Path
              d={`${line} L${lastPoint.x} ${height} L0 ${height} Z`}
              fill="url(#fill)"
            />
          </Svg>
        </Animated.View>
      )}

      <Svg width={width} height={height}>
        <AnimatedPath
          d={line}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={[length, length]}
          animatedProps={lineProps}
        />
        <AnimatedCircle
          cx={lastPoint.x}
          cy={lastPoint.y}
          fill={dotColor}
          animatedProps={pulseProps}
        />
        <AnimatedCircle
          cx={lastPoint.x}
          cy={lastPoint.y}
          fill={dotColor}
          animatedProps={dotProps}
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  fill: {
    position: "absolute",
    top: 0,
    left: 0,
    overflow: "hidden",
  },
});

export default Sparkline;

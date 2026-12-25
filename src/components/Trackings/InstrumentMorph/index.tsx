import { memo } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { colors } from "../../../theme";
import {
  formatNumber,
  formatStatValue,
  MeasurementUnit,
} from "../../../utils/tracking";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const INK = "#16151D";
const TOP = 16;
const HEIGHT = 158;

// the same sizes as TapeMeasure (first) and Dial (second)
const STEP_WIDTHS = [22, (4.5 * Math.PI * 300) / 180];
const BAND_HEIGHTS = [104, 120];
const LABEL_TOPS = [71, 54];
const POINTER_ENDS = [80, 62];
const START_LINE_LENGTHS = [116, 48];
const DIAL_RADIUS = 300;
/** Further from the pointer nothing is on the screen, in points. */
const REACH = 245;
const START_LABEL_WIDTH = 160;
const LABEL_WIDTH = 60;
/** Labels on both sides of the pointer. */
const LABEL_OFFSETS = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];

export interface InstrumentReading {
  value: number;
  start: number;
  /** What one whole tick stands for. */
  step: number;
  unit: MeasurementUnit;
}

/**
 * A point at a distance along the top edge. A tape is a dial with an endless
 * radius, so bending it is only making the radius smaller.
 */
const getEdge = (distance: number, bend: number, centerX: number) => {
  "worklet";
  const curve = bend / DIAL_RADIUS;

  if (curve < 0.00001) {
    return { x: centerX + distance, y: TOP, angle: 0 };
  }

  const angle = distance * curve;

  return {
    x: centerX + Math.sin(angle) / curve,
    y: TOP + (1 - Math.cos(angle)) / curve,
    angle,
  };
};

const mix = (values: number[], bend: number) => {
  "worklet";
  return values[0] + (values[1] - values[0]) * bend;
};

const round = (value: number) => {
  "worklet";
  return Math.round(value * 100) / 100;
};

interface LabelProps {
  bend: SharedValue<number>;
  reading: InstrumentReading;
  offset: number;
  isScale: boolean;
  centerX: number;
}

const Label = memo(
  ({ bend, reading, offset, isScale, centerX }: LabelProps) => {
    const steps = reading.value / reading.step;
    const labelStep = Math.round(steps / 2) * 2 + offset * 2;

    const style = useAnimatedStyle(() => {
      const distance = (labelStep - steps) * mix(STEP_WIDTHS, bend.value);
      const { x, y, angle } = getEdge(distance, bend.value, centerX);
      const top = mix(LABEL_TOPS, bend.value);

      return {
        // one set of numbers is gone before the other comes
        opacity: isScale
          ? interpolate(bend.value, [0.45, 0.9], [0, 1], "clamp")
          : interpolate(bend.value, [0.1, 0.5], [1, 0], "clamp"),
        transform: [
          { translateX: x - LABEL_WIDTH / 2 },
          { translateY: y },
          { rotate: `${angle}rad` },
          { translateY: top },
        ],
      };
    });

    return (
      <Animated.View style={[styles.label, style]}>
        <Text
          style={[styles.labelText, isScale && styles.scaleLabelText]}
          allowFontScaling={false}
        >
          {labelStep < 0 ? "" : formatNumber(labelStep * reading.step)}
        </Text>
      </Animated.View>
    );
  },
);

interface InstrumentMorphProps {
  /** 0 is the flat tape, 1 the round dial. */
  bend: SharedValue<number>;
  tape: InstrumentReading;
  scale: InstrumentReading;
}

/**
 * The tape while it bends into the dial of the scale. It is painted again for
 * every frame, so it only stands in for them while one becomes the other.
 */
const InstrumentMorph: React.FC<InstrumentMorphProps> = ({
  bend,
  tape,
  scale,
}) => {
  const { width } = useWindowDimensions();
  const centerX = width / 2;

  // half steps from the last long tick; the ticks slide the shortest way
  const tapePhase = ((tape.value / tape.step) * 2) % 4;
  const scalePhase = ((scale.value / scale.step) * 2) % 4;
  const phaseChange = ((((scalePhase - tapePhase + 2) % 4) + 4) % 4) - 2;

  const startSteps = [
    (tape.start - tape.value) / tape.step,
    (scale.start - scale.value) / scale.step,
  ];

  const paths = useDerivedValue(() => {
    const amount = bend.value;
    const stepWidth = mix(STEP_WIDTHS, amount);
    const bottom = TOP + mix(BAND_HEIGHTS, amount);

    const getTopEdge = (from: number, to: number) => {
      const count = Math.max(Math.ceil(Math.abs(to - from) / 24), 1);
      let edge = "";

      for (let index = 0; index <= count; index++) {
        const { x, y } = getEdge(
          from + ((to - from) * index) / count,
          amount,
          centerX,
        );

        edge += `${index === 0 ? "M" : "L"}${round(x)} ${round(y)}`;
      }

      return edge;
    };

    const getLine = (distance: number, length: number) => {
      const { x, y, angle } = getEdge(distance, amount, centerX);

      return `M${round(x)} ${round(y)}L${round(x - Math.sin(angle) * length)} ${round(y + Math.cos(angle) * length)}`;
    };

    const phase = tapePhase + phaseChange * amount;
    let strongTicks = "";
    let lightTicks = "";

    for (let half = -26; half <= 30; half++) {
      const distance = ((half - phase) * stepWidth) / 2;

      if (Math.abs(distance) > REACH) continue;

      if (half % 2 !== 0) lightTicks += getLine(distance, 18);
      else strongTicks += getLine(distance, half % 4 === 0 ? 44 : 32);
    }

    const startDistance = Math.min(
      Math.max(mix(startSteps, amount) * stepWidth, -REACH),
      REACH,
    );
    const startEdge = getEdge(startDistance, amount, centerX);
    const startBottomX =
      startEdge.x -
      Math.tan(startEdge.angle) * Math.max(bottom - startEdge.y, 0);

    return {
      band: `${getTopEdge(-REACH, REACH)}L${width + REACH} ${round(bottom)}L${-REACH} ${round(bottom)}Z`,
      range: `${getTopEdge(0, startDistance)}L${round(startBottomX)} ${round(bottom)}L${centerX} ${round(bottom)}Z`,
      strongTicks,
      lightTicks,
      startLine:
        Math.abs(startDistance) < REACH
          ? getLine(startDistance, mix(START_LINE_LENGTHS, amount))
          : "M0 0",
      pointer: `M${centerX} 14V${round(mix(POINTER_ENDS, amount))}`,
    };
  }, [bend, centerX, tapePhase, phaseChange, startSteps[0], startSteps[1]]);

  const bandProps = useAnimatedProps(() => ({ d: paths.value.band }));
  const rangeProps = useAnimatedProps(() => ({ d: paths.value.range }));
  const strongProps = useAnimatedProps(() => ({ d: paths.value.strongTicks }));
  const lightProps = useAnimatedProps(() => ({ d: paths.value.lightTicks }));
  const startProps = useAnimatedProps(() => ({ d: paths.value.startLine }));
  const pointerProps = useAnimatedProps(() => ({ d: paths.value.pointer }));

  const tapeStartStyle = useAnimatedStyle(() => ({
    opacity: interpolate(bend.value, [0, 0.4], [1, 0], "clamp"),
  }));
  const scaleStartStyle = useAnimatedStyle(() => ({
    opacity: interpolate(bend.value, [0.6, 1], [0, 1], "clamp"),
  }));

  const tapeStartX =
    centerX + startSteps[0] * STEP_WIDTHS[0] - START_LABEL_WIDTH / 2;

  return (
    <View style={styles.container} pointerEvents="none">
      <Svg width={width} height={HEIGHT}>
        <AnimatedPath animatedProps={bandProps} fill={colors.primary} />
        <AnimatedPath animatedProps={rangeProps} fill="#3B00B3" />
        <AnimatedPath
          animatedProps={strongProps}
          stroke="#fff"
          strokeWidth={2}
        />
        <AnimatedPath
          animatedProps={lightProps}
          stroke="#fff"
          strokeWidth={1.2}
        />
        <AnimatedPath
          animatedProps={startProps}
          stroke={INK}
          strokeWidth={2.5}
        />
        <Path d={`M${centerX - 12} 0h24l-12 18z`} fill={INK} />
        <AnimatedPath
          animatedProps={pointerProps}
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </Svg>

      <View style={styles.labels}>
        {LABEL_OFFSETS.map((offset) => (
          <Label
            key={`tape-${offset}`}
            bend={bend}
            reading={tape}
            offset={offset}
            isScale={false}
            centerX={centerX}
          />
        ))}
        {LABEL_OFFSETS.map((offset) => (
          <Label
            key={`scale-${offset}`}
            bend={bend}
            reading={scale}
            offset={offset}
            isScale
            centerX={centerX}
          />
        ))}
      </View>

      <Animated.Text
        style={[
          styles.start,
          {
            top: 136,
            left: Math.min(Math.max(tapeStartX, 0), width - START_LABEL_WIDTH),
          },
          tapeStartStyle,
        ]}
      >
        Başlangıç {formatStatValue(tape.unit, tape.start)}
      </Animated.Text>
      <Animated.Text
        style={[
          styles.start,
          { top: 140, left: centerX - START_LABEL_WIDTH / 2 },
          scaleStartStyle,
        ]}
      >
        Başlangıç {formatStatValue(scale.unit, scale.start)}
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: HEIGHT,
  },
  // cuts the numbers off where the dial ends
  labels: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: TOP + BAND_HEIGHTS[1],
    overflow: "hidden",
  },
  label: {
    position: "absolute",
    top: 0,
    left: 0,
    width: LABEL_WIDTH,
    // turns around its point on the edge
    transformOrigin: "50% 0%",
  },
  labelText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  scaleLabelText: {
    fontSize: 16,
  },
  start: {
    position: "absolute",
    width: START_LABEL_WIDTH,
    fontSize: 14,
    color: "#62606E",
    textAlign: "center",
  },
});

export default memo(InstrumentMorph);

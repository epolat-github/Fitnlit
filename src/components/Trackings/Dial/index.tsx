import { memo, ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { colors } from "../../../theme";
import { formatNumber } from "../../../utils/tracking";
import Pointer from "../Pointer";

/** Only the top of the dial is seen, like in the window of a bathroom scale. */
const RADIUS = 300;
const VISIBLE_HEIGHT = 120;
const POINTER_SPACE = 16;
const LABEL_WIDTH = 60;

export const DIAL_HEIGHT = VISIBLE_HEIGHT + POINTER_SPACE;

interface TicksProps {
  count: number;
  /** Every how many ticks there is a long one, under a number. */
  long: number;
  middle: number;
}

/** Drawn once, the whole dial turns after that. */
const Ticks = memo(({ count, long, middle }: TicksProps) => {
  let strongTicks = "";
  let lightTicks = "";

  for (let index = 0; index < count; index++) {
    const angle = (index / count) * 2 * Math.PI;
    const length = index % long === 0 ? 44 : index % middle === 0 ? 32 : 18;
    const inner = RADIUS - length;
    const line = `M${RADIUS + RADIUS * Math.sin(angle)} ${RADIUS - RADIUS * Math.cos(angle)}L${RADIUS + inner * Math.sin(angle)} ${RADIUS - inner * Math.cos(angle)}`;

    if (length > 18) strongTicks += line;
    else lightTicks += line;
  }

  return (
    <Svg width={2 * RADIUS} height={2 * RADIUS}>
      <Path d={strongTicks} stroke="#fff" strokeWidth={2} />
      <Path d={lightTicks} stroke="#fff" strokeWidth={1.2} />
    </Svg>
  );
});

interface LabelProps {
  number: number;
  /** Clockwise from the top of the dial, in degrees. */
  angle: number;
}

export const DialLabel = memo(({ number, angle }: LabelProps) => (
  <View
    style={[styles.label, { transform: [{ rotate: `${angle % 360}deg` }] }]}
  >
    <Text style={styles.labelText} allowFontScaling={false}>
      {formatNumber(number)}
    </Text>
  </View>
));

/** A line over the dial, for the value it was started from. */
export const DialLine = ({ angle }: { angle: number }) => (
  <View
    style={[
      styles.lineHolder,
      { transform: [{ rotate: `${angle % 360}deg` }] },
    ]}
  >
    <View style={styles.line} />
  </View>
);

interface DialProps {
  ticks: TicksProps;
  /** How far the dial is turned, clockwise in degrees. */
  rotation: SharedValue<number>;
  /** Turns with the dial. */
  children: ReactNode;
  /** Under the ticks, does not turn. */
  background?: ReactNode;
}

/** The dial of a bathroom scale, which turns under a fixed pointer. */
const Dial: React.FC<DialProps> = ({
  ticks,
  rotation,
  children,
  background,
}) => {
  const rotationStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value % 360}deg` }],
  }));

  return (
    <View style={styles.window} pointerEvents="none">
      <View style={styles.dial}>
        {background}
        <Animated.View style={[StyleSheet.absoluteFill, rotationStyle]}>
          <Ticks {...ticks} />
          {children}
        </Animated.View>
      </View>
      {/* ends above the numbers */}
      <Pointer height={POINTER_SPACE + 48} />
    </View>
  );
};

interface DialRangeProps {
  /** Where the start is from the pointer, clockwise in degrees. */
  startAngle: SharedValue<number>;
}

const limitAngle = (angle: number) => {
  "worklet";
  return Math.min(Math.max(angle, -90), 90);
};

/**
 * Darkens the dial between the pointer and the start. A cover on each half
 * turns away from the pointer, so nothing has to be painted again.
 */
export const DialRange: React.FC<DialRangeProps> = ({ startAngle }) => {
  const rightStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${Math.max(limitAngle(startAngle.value), 0)}deg` }],
  }));
  const leftStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${Math.min(limitAngle(startAngle.value), 0)}deg` }],
  }));

  return (
    <>
      <View style={[styles.half, styles.rightHalf]}>
        <Animated.View style={[styles.cover, styles.rightCover, rightStyle]} />
      </View>
      <View style={[styles.half, styles.leftHalf]}>
        <Animated.View style={[styles.cover, styles.leftCover, leftStyle]} />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  window: {
    height: DIAL_HEIGHT,
    overflow: "hidden",
  },
  dial: {
    position: "absolute",
    top: POINTER_SPACE,
    left: "50%",
    marginLeft: -RADIUS,
    width: 2 * RADIUS,
    height: 2 * RADIUS,
    borderRadius: RADIUS,
    backgroundColor: colors.primary,
    overflow: "hidden",
  },
  label: {
    position: "absolute",
    top: 0,
    left: RADIUS - LABEL_WIDTH / 2,
    width: LABEL_WIDTH,
    height: RADIUS,
    paddingTop: 54,
    // turns around the middle of the dial
    transformOrigin: "50% 100%",
  },
  labelText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  lineHolder: {
    position: "absolute",
    top: 0,
    left: RADIUS - 1.5,
    width: 3,
    height: RADIUS,
    transformOrigin: "50% 100%",
  },
  line: {
    height: 48,
    backgroundColor: "#16151D",
  },
  half: {
    position: "absolute",
    top: 0,
    width: RADIUS,
    height: RADIUS,
    overflow: "hidden",
    backgroundColor: "#3B00B3",
  },
  rightHalf: {
    left: RADIUS,
  },
  leftHalf: {
    left: 0,
  },
  cover: {
    position: "absolute",
    top: 0,
    width: 2 * RADIUS,
    height: 2 * RADIUS,
    backgroundColor: colors.primary,
  },
  rightCover: {
    left: 0,
    transformOrigin: "0% 50%",
  },
  leftCover: {
    right: 0,
    transformOrigin: "100% 50%",
  },
});

export default Dial;

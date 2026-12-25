import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";

const WIDTH = 240;
const HEIGHT = 172;
/** Where the kettlebell stands, it swells from here while it breathes. */
const FLOOR = { x: 120, y: 152 };

const HANDLE_COLOR = "#BDB2FA";
const FACE_COLOR = "#5B4BC4";
const CHEEK_COLOR = "#FFC9D6";

const SVG_PROPS = {
  width: WIDTH,
  height: HEIGHT,
  viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
};

interface SnoreProps {
  /** Goes from 0 to 1 again and again. */
  progress: SharedValue<number>;
  /** How far this letter is ahead of the others, between 0 and 1. */
  offset: number;
  path: string;
}

/** A "z" that rises and fades away. */
const Snore: React.FC<SnoreProps> = ({ progress, offset, path }) => {
  const style = useAnimatedStyle(() => {
    const position = (progress.value + offset) % 1;

    return {
      opacity: interpolate(position, [0, 0.25, 0.7, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: 5 * position },
        { translateY: 6 - 16 * position },
      ],
    };
  });

  return (
    <Animated.View style={[styles.layer, style]}>
      <Svg {...SVG_PROPS}>
        <Path
          d={path}
          fill="none"
          stroke="#8B80F8"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Animated.View>
  );
};

/** A kettlebell that naps next to its friends until there is a program. */
const SleepyKettlebell = () => {
  // goes back and forth between 0 and 1
  const breath = useSharedValue(0);
  const snore = useSharedValue(0);

  useEffect(() => {
    breath.value = withRepeat(
      withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    snore.value = withRepeat(
      withTiming(1, { duration: 4400, easing: Easing.linear }),
      -1,
    );
  }, [breath, snore]);

  const kettlebellStyle = useAnimatedStyle(() => ({
    transform: [
      { scaleX: 1 + 0.015 * breath.value },
      { scaleY: 1 + 0.04 * breath.value },
    ],
  }));

  return (
    <View
      style={styles.container}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg {...SVG_PROPS} style={styles.layer}>
        <Path
          d="M206 92C212 52 174 20 132 22c-30 1-44-10-72 8-32 20-42 62-22 92 16 24 50 26 84 26 40 0 78-14 84-56Z"
          fill="#EEEAFF"
        />

        {/* sparkles and crumbs */}
        <G fill="#fff">
          <Path d="M62 44q1.5 6.5 8 8q-6.5 1.5-8 8q-1.5-6.5-8-8q6.5-1.5 8-8Z" />
          <Path d="M46 84q1.2 5 6 6q-4.8 1.2-6 6q-1.2-4.8-6-6q4.8-1 6-6Z" />
        </G>
        <Circle cx={32} cy={36} r={4} fill="#FFDDE5" />
        <Circle cx={218} cy={62} r={3.5} fill="#CFEFDD" />
        <Circle cx={18} cy={118} r={3} fill="#D9D2FF" />

        {/* shadows */}
        <G fill="#DDD6FF">
          <Ellipse cx={120} cy={153} rx={44} ry={5} />
          <Ellipse cx={46} cy={153} rx={26} ry={3.5} />
          <Ellipse cx={195} cy={153} rx={15} ry={3.5} />
        </G>

        {/* dumbbell */}
        <Rect x={30} y={138} width={32} height={5} rx={2.5} fill="#D9D2FF" />
        <G fill={HANDLE_COLOR}>
          <Rect x={28} y={128} width={8} height={25} rx={3.5} />
          <Rect x={56} y={128} width={8} height={25} rx={3.5} />
          <Rect x={22} y={133} width={6} height={15} rx={3} />
          <Rect x={64} y={133} width={6} height={15} rx={3} />
        </G>

        {/* water bottle */}
        <Rect x={190} y={101} width={10} height={9} rx={2.5} fill="#6CC79A" />
        <Rect x={184} y={108} width={22} height={45} rx={7} fill="#8FDDB4" />
        <Rect x={184} y={124} width={22} height={13} fill="#CFEFDD" />
      </Svg>

      <Animated.View style={[styles.layer, styles.kettlebell, kettlebellStyle]}>
        <Svg {...SVG_PROPS}>
          <Path
            d="M97 80C84 34 156 34 143 80"
            fill="none"
            stroke={HANDLE_COLOR}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <Path
            d="M96 152C82 144 74 129 74 113C74 87 95 68 120 68C145 68 166 87 166 113C166 129 158 144 144 152Z"
            fill="#fff"
            stroke="#D9D2FF"
            strokeWidth={2}
            strokeLinejoin="round"
          />

          <Ellipse cx={96} cy={119} rx={6} ry={4} fill={CHEEK_COLOR} />
          <Ellipse cx={144} cy={119} rx={6} ry={4} fill={CHEEK_COLOR} />
          <G
            fill="none"
            stroke={FACE_COLOR}
            strokeWidth={2.8}
            strokeLinecap="round"
          >
            <Path d="M99 108q6 6 12 0M129 108q6 6 12 0M114 119q6 6 12 0" />
          </G>
        </Svg>
      </Animated.View>

      <Snore progress={snore} offset={0} path="M165 66h9l-9 11h9" />
      <Snore progress={snore} offset={0.5} path="M181 42h12l-12 14h12" />
    </View>
  );
};

export default SleepyKettlebell;

const styles = StyleSheet.create({
  container: {
    width: WIDTH,
    height: HEIGHT,
  },
  layer: {
    position: "absolute",
    top: 0,
    left: 0,
    width: WIDTH,
    height: HEIGHT,
  },
  kettlebell: {
    transformOrigin: [FLOOR.x, FLOOR.y, 0],
  },
});

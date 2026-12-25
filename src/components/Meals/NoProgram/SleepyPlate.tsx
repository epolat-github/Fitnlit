import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";

const WIDTH = 240;
const HEIGHT = 172;
/** Where the sprout grows out of the plate, it sways around this point. */
const SPROUT_ROOT = { x: 120, y: 42 };

const CUTLERY_COLOR = "#BDB2FA";
const FACE_COLOR = "#5B4BC4";
const CHEEK_COLOR = "#FFC9D6";

const SVG_PROPS = {
  width: WIDTH,
  height: HEIGHT,
  viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
};

/** A plate that naps between its fork and knife until there is a program. */
const SleepyPlate = () => {
  // both go back and forth between 0 and 1
  const breath = useSharedValue(0);
  const sway = useSharedValue(0);

  useEffect(() => {
    const easing = Easing.inOut(Easing.sin);

    breath.value = withRepeat(
      withTiming(1, { duration: 2200, easing }),
      -1,
      true,
    );
    sway.value = withRepeat(
      withTiming(1, { duration: 1700, easing }),
      -1,
      true,
    );
  }, [breath, sway]);

  const plateStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -5 * breath.value }],
  }));

  const sproutStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${-7 + 14 * sway.value}deg` }],
  }));

  const shadowStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 - 0.1 * breath.value }],
  }));

  return (
    <View
      style={styles.container}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg {...SVG_PROPS} style={styles.layer}>
        <Path
          d="M34 92C28 52 66 20 108 22c30 1 44-10 72 8 32 20 42 62 22 92-16 24-50 26-84 26-40 0-78-14-84-56Z"
          fill="#EEEAFF"
        />

        {/* sparkles and crumbs */}
        <G fill="#fff">
          <Path d="M62 40q1.5 6.5 8 8q-6.5 1.5-8 8q-1.5-6.5-8-8q6.5-1.5 8-8Z" />
          <Path d="M184 34q1.2 5 6 6q-4.8 1.2-6 6q-1.2-4.8-6-6q4.8-1 6-6Z" />
        </G>
        <Circle cx={208} cy={34} r={4} fill="#FFDDE5" />
        <Circle cx={26} cy={58} r={3.5} fill="#CFEFDD" />
        <Circle cx={218} cy={132} r={3} fill="#D9D2FF" />

        {/* fork */}
        <G
          fill="none"
          stroke={CUTLERY_COLOR}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <Path d="M42 66v15a9 9 0 0 0 18 0V66M51 66v68" />
        </G>

        {/* knife */}
        <Path
          d="M187 134V68c0-3 3-4 5-2 7 7 9 21 7 34-.4 2.5-2 4-4.5 4H192v30a2.5 2.5 0 0 1-5 0Z"
          fill={CUTLERY_COLOR}
          stroke={CUTLERY_COLOR}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </Svg>

      <Animated.View style={[styles.layer, shadowStyle]}>
        <Svg {...SVG_PROPS}>
          <Ellipse cx={120} cy={156} rx={40} ry={4.5} fill="#DDD6FF" />
        </Svg>
      </Animated.View>

      <Animated.View style={[styles.layer, plateStyle]}>
        <Animated.View style={[styles.layer, styles.sprout, sproutStyle]}>
          <Svg {...SVG_PROPS}>
            <Path
              d="M120 44C120 36 120 32 121 26"
              fill="none"
              stroke="#6CC79A"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <Path
              d="M121 28C108 29 101 22 100 12c12-1 20 5 21 16Z"
              fill="#8FDDB4"
            />
            <Path d="M121 27c0-10 7-17 19-17 0 11-7 18-19 17Z" fill="#6CC79A" />
          </Svg>
        </Animated.View>

        <Svg {...SVG_PROPS}>
          <Circle
            cx={120}
            cy={94}
            r={52}
            fill="#fff"
            stroke="#D9D2FF"
            strokeWidth={2}
          />
          <Circle
            cx={120}
            cy={94}
            r={38}
            fill="#F8F6FF"
            stroke="#E8E3FF"
            strokeWidth={2}
          />

          <Ellipse cx={97} cy={101} rx={6} ry={4} fill={CHEEK_COLOR} />
          <Ellipse cx={143} cy={101} rx={6} ry={4} fill={CHEEK_COLOR} />
          <G
            fill="none"
            stroke={FACE_COLOR}
            strokeWidth={2.8}
            strokeLinecap="round"
          >
            <Path d="M99 90q6 6 12 0M129 90q6 6 12 0M114 101q6 6 12 0" />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
};

export default SleepyPlate;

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
  sprout: {
    transformOrigin: [SPROUT_ROOT.x, SPROUT_ROOT.y, 0],
  },
});

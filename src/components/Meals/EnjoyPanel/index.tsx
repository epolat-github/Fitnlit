import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

import { colors, spacing } from "../../../theme";

const EASING = Easing.out(Easing.cubic);

/** The drawing is made on 240 x 180 and shown slightly smaller. */
const SCALE = 0.9;
const canvas = {
  width: 240 * SCALE,
  height: 180 * SCALE,
  viewBox: "0 0 240 180",
};
/** How far the lid is lowered when it is closed. */
const LID_DROP = 54 * SCALE;
/** From one shake of the lid to the next. */
const RATTLE_INTERVAL = 6000;

const HEART =
  "M120 151c-17-10-27-19-27-30a14 14 0 0 1 27-6a14 14 0 0 1 27 6c0 11-10 20-27 30z";
const WISP =
  "M12 51C2 41 21 33 13 19C10 13 13 7 19 2C16 9 23 14 23 22C23 35 6 39 16 51z";
const WISP_SIZE = { width: 28, height: 52 };
/** Two next to the heart, two that escape around the lid. */
const WISPS = [
  { x: 72, y: 150, isMirrored: false },
  { x: 210, y: 118, isMirrored: true },
  { x: 168, y: 150, isMirrored: true },
  { x: 30, y: 118, isMirrored: false },
];

interface SteamProps {
  index: number;
  time: SharedValue<number>;
  /** Fades the steam in when it starts. */
  visibility: SharedValue<number>;
}

const Steam: React.FC<SteamProps> = ({ index, time, visibility }) => {
  const { x, y, isMirrored } = WISPS[index];

  const animatedStyle = useAnimatedStyle(() => {
    // the wisps rise one after another
    const progress = (time.value + 1 - index / WISPS.length) % 1;

    return {
      opacity:
        visibility.value *
        interpolate(progress, [0, 0.3, 0.55, 1], [0, 1, 1, 0]),
      transform: [
        { translateY: interpolate(progress, [0, 1], [10, -16]) },
        { scaleX: isMirrored ? -1 : 1 },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          left: (x - WISP_SIZE.width / 2) * SCALE,
          top: (y - WISP_SIZE.height) * SCALE,
        },
        animatedStyle,
      ]}
    >
      <Svg
        width={WISP_SIZE.width * SCALE}
        height={WISP_SIZE.height * SCALE}
        viewBox={`0 0 ${WISP_SIZE.width} ${WISP_SIZE.height}`}
      >
        <Defs>
          <LinearGradient id="steam" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.secondary} stopOpacity={0} />
            <Stop offset="0.5" stopColor={colors.secondary} stopOpacity={0.6} />
            <Stop offset="1" stopColor={colors.secondary} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={WISP} fill="url(#steam)" />
      </Svg>
    </Animated.View>
  );
};

/** The lilac of the tray and of the rim of the lid. */
const RimGradient = () => (
  <LinearGradient id="rim" x1="0" y1="0" x2="1" y2="0">
    <Stop offset="0" stopColor="#EDE4FF" />
    <Stop offset="1" stopColor="#BFA1FF" />
  </LinearGradient>
);

const Tray = () => (
  <Svg {...canvas}>
    <Defs>
      <RimGradient />
      <RadialGradient id="glow">
        <Stop offset="0" stopColor="#fff" stopOpacity={1} />
        <Stop offset="0.6" stopColor="#fff" stopOpacity={0.7} />
        <Stop offset="1" stopColor="#fff" stopOpacity={0} />
      </RadialGradient>
      <RadialGradient id="shadow">
        <Stop offset="0" stopColor={colors.primary} stopOpacity={0.22} />
        <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
      </RadialGradient>
    </Defs>
    <Circle cx={120} cy={92} r={88} fill="url(#glow)" />
    <Ellipse cx={120} cy={171} rx={96} ry={9} fill="url(#shadow)" />
    <Rect x={28} y={151} width={184} height={15} rx={7.5} fill="url(#rim)" />
    <Rect
      x={40}
      y={153.5}
      width={110}
      height={3.5}
      rx={1.7}
      fill="#fff"
      opacity={0.6}
    />
  </Svg>
);

const Heart = () => (
  <Svg {...canvas}>
    <Defs>
      <LinearGradient id="heart" x1="0.2" y1="0" x2="0.8" y2="1">
        <Stop offset="0" stopColor="#FF9A84" />
        <Stop offset="1" stopColor="#FF5640" />
      </LinearGradient>
    </Defs>
    <Path d={HEART} fill="url(#heart)" />
    <Path
      d="M99 125c-2-8 5-14 12-11c-6 1-9 5-9 10c0 2-3 3-3 1z"
      fill="#fff"
      opacity={0.55}
    />
  </Svg>
);

const Lid = () => (
  <Svg {...canvas}>
    <Defs>
      <RimGradient />
      <LinearGradient id="lid" x1="0.1" y1="0" x2="0.8" y2="1">
        <Stop offset="0" stopColor="#D9C9FF" />
        <Stop offset="0.5" stopColor="#AA80FF" />
        <Stop offset="1" stopColor="#7F45FF" />
      </LinearGradient>
      <LinearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#fff" stopOpacity={0.6} />
        <Stop offset="1" stopColor="#fff" stopOpacity={0} />
      </LinearGradient>
    </Defs>
    <Circle cx={120} cy={25} r={10} fill="url(#lid)" />
    <Circle cx={117} cy={22} r={3.5} fill="#fff" opacity={0.45} />
    <Path d="M54 99C54 57 83 33 120 33s66 24 66 66z" fill="url(#lid)" />
    <Path
      d="M69 88c0-24 13-40 35-46c4-1 5 2 2 4c-14 9-20 23-21 41c0 9-16 10-16 1z"
      fill="url(#shine)"
    />
    <Rect x={42} y={92} width={156} height={13} rx={6.5} fill="url(#rim)" />
    <Rect
      x={54}
      y={94.5}
      width={80}
      height={3}
      rx={1.5}
      fill="#fff"
      opacity={0.7}
    />
  </Svg>
);

interface EnjoyPanelProps {
  /** Starts the animation. The lid is lifted only once. */
  isReached: SharedValue<boolean>;
}

/** The end of a recipe: a lid is lifted and the user is wished a good meal. */
const EnjoyPanel: React.FC<EnjoyPanelProps> = ({ isReached }) => {
  const panel = useSharedValue(0);
  const lift = useSharedValue(0);
  // milliseconds since the steam last shook the lid
  const rattle = useSharedValue(0);
  const text = useSharedValue(0);
  const steam = useSharedValue(0);

  useAnimatedReaction(
    () => isReached.value,
    (reached) => {
      if (!reached || panel.value > 0) return;

      panel.value = withTiming(1, { duration: 400, easing: EASING });
      lift.value = withDelay(
        350,
        withTiming(1, { duration: 700, easing: EASING }),
      );
      text.value = withDelay(
        650,
        withTiming(1, { duration: 400, easing: EASING }),
      );
      steam.value = withDelay(
        700,
        withRepeat(
          withTiming(1, { duration: 2800, easing: Easing.linear }),
          -1,
        ),
      );
      rattle.value = withDelay(
        1400,
        withRepeat(
          withTiming(RATTLE_INTERVAL, {
            duration: RATTLE_INTERVAL,
            easing: Easing.linear,
          }),
          -1,
        ),
      );
    },
  );

  const panelStyle = useAnimatedStyle(() => ({
    opacity: panel.value,
    transform: [{ translateY: 24 * (1 - panel.value) }],
  }));

  const lidStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: LID_DROP * (1 - lift.value) },
      {
        rotate: `${interpolate(
          rattle.value,
          [0, 90, 210, 320, 420, 540],
          [0, -6, 5, -4, 3, 0],
          "clamp",
        )}deg`,
      },
    ],
  }));

  // two beats while the lid shakes, still in between
  const heartStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: interpolate(
          rattle.value,
          [0, 130, 270, 400, 600],
          [1, 1.18, 1, 1.12, 1],
          "clamp",
        ),
      },
    ],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: text.value,
    transform: [{ translateY: 10 * (1 - text.value) }],
  }));

  return (
    <Animated.View style={[styles.panel, panelStyle]}>
      <View
        style={styles.dish}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Tray />

        {WISPS.map((_, index) => (
          <Steam
            key={`steam-${index}`}
            index={index}
            time={steam}
            visibility={text}
          />
        ))}

        <Animated.View style={[styles.layer, styles.heart, heartStyle]}>
          <Heart />
        </Animated.View>

        {/* hides the heart until it is lifted */}
        <Animated.View style={[styles.layer, styles.lid, lidStyle]}>
          <Lid />
        </Animated.View>
      </View>

      <Animated.View style={[styles.texts, textStyle]}>
        <Text style={styles.title}>Afiyet olsun!</Text>
        <Text style={styles.description}>
          Tarif tamam, sofraya geçebilirsiniz.
        </Text>
      </Animated.View>
    </Animated.View>
  );
};

export default EnjoyPanel;

const styles = StyleSheet.create({
  panel: {
    alignItems: "center",
    gap: spacing.medium,
    paddingVertical: spacing.large,
    paddingHorizontal: spacing.medium,
    borderRadius: spacing.large,
    backgroundColor: "#F3F0FF",
  },
  dish: {
    width: canvas.width,
    height: canvas.height,
  },
  layer: {
    ...StyleSheet.absoluteFill,
  },
  // beats around its own middle
  heart: {
    transformOrigin: [120 * SCALE, 132 * SCALE, 0],
  },
  // rocks on the middle of its rim
  lid: {
    transformOrigin: [120 * SCALE, 98 * SCALE, 0],
  },
  texts: {
    alignItems: "center",
    gap: spacing.tiny,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.primary,
  },
  description: {
    textAlign: "center",
    color: "#66646E",
  },
});

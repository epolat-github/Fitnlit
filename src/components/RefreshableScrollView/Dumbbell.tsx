import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Ellipse, Rect } from "react-native-svg";

import { colors } from "../../theme";

const AnimatedRect = Animated.createAnimatedComponent(Rect);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

const WIDTH = 100;
const HEIGHT = 56;
const CENTER_X = WIDTH / 2;
const CENTER_Y = 24;
const GHOST_COLOR = "#E4DDFF";

const HANDLE = { width: 32, height: 6, drawnAt: 0.3 };

/** From the inside out, in the order they are drawn while pulling. */
const PLATES = [
  { distance: 16, width: 11, height: 40, radius: 4, color: colors.primary },
  { distance: 28, width: 9, height: 26, radius: 3.5, color: "#7733ff" },
  { distance: 38, width: 5, height: 9, radius: 2, color: colors.secondary },
].map((plate, index) => ({
  ...plate,
  from: 0.25 + index * 0.25,
  to: 0.5 + index * 0.25,
}));

/** The progress at which each part is complete, starting with the handle. */
export const PARTS_DRAWN_AT = [HANDLE.drawnAt, ...PLATES.map(({ to }) => to)];

interface PlateProps {
  plate: (typeof PLATES)[number];
  side: "left" | "right";
  progress: SharedValue<number>;
}

const Plate: React.FC<PlateProps> = ({ plate, side, progress }) => {
  const { distance, width, height, radius, color, from, to } = plate;

  const outline = 2 * (width + height) - 8 * radius + 2 * Math.PI * radius;
  const rect = {
    x: side === "left" ? CENTER_X - distance - width : CENTER_X + distance,
    y: CENTER_Y - height / 2,
    width,
    height,
    rx: radius,
  };

  // the outline is drawn first, then the plate fills up
  const animatedProps = useAnimatedProps(() => {
    const drawn = interpolate(
      progress.value,
      [from, to],
      [0, 1],
      Extrapolation.CLAMP,
    );

    return {
      strokeDashoffset: outline * (1 - drawn),
      strokeOpacity: drawn > 0 ? 1 : 0,
      fillOpacity: interpolate(drawn, [0.5, 1], [0, 1], Extrapolation.CLAMP),
    };
  });

  return (
    <>
      <Rect {...rect} fill="none" stroke={GHOST_COLOR} strokeWidth={1.5} />
      <AnimatedRect
        {...rect}
        fill={color}
        stroke={color}
        strokeWidth={1.5}
        strokeDasharray={outline}
        animatedProps={animatedProps}
      />
    </>
  );
};

interface DumbbellProps {
  /** How much of the dumbbell is drawn, from 0 to 1. */
  progress: SharedValue<number>;
  /** 0 on the floor, 1 at the top of a lift. */
  lift: SharedValue<number>;
}

const Dumbbell: React.FC<DumbbellProps> = ({ progress, lift }) => {
  const handleProps = useAnimatedProps(() => {
    const width = interpolate(
      progress.value,
      [0, HANDLE.drawnAt],
      [0, HANDLE.width],
      Extrapolation.CLAMP,
    );

    return { x: CENTER_X - width / 2, width };
  });

  const shadowProps = useAnimatedProps(() => ({
    rx: interpolate(lift.value, [0, 1], [34, 20]),
    opacity:
      interpolate(progress.value, [0.7, 1], [0, 1], Extrapolation.CLAMP) *
      interpolate(lift.value, [0, 1], [0.16, 0.06]),
  }));

  const liftStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -16 * lift.value },
      { rotate: `${-10 * lift.value}deg` },
    ],
  }));

  const handle = {
    y: CENTER_Y - HANDLE.height / 2,
    height: HANDLE.height,
  };

  return (
    <Animated.View style={{ width: WIDTH, height: HEIGHT }}>
      <Svg width={WIDTH} height={HEIGHT} style={{ position: "absolute" }}>
        <AnimatedEllipse
          cx={CENTER_X}
          cy={HEIGHT - 5}
          ry={3}
          fill={colors.primary}
          animatedProps={shadowProps}
        />
      </Svg>

      <Animated.View style={liftStyle}>
        <Svg width={WIDTH} height={HEIGHT}>
          <Rect
            {...handle}
            x={CENTER_X - HANDLE.width / 2}
            width={HANDLE.width}
            fill={GHOST_COLOR}
          />
          <AnimatedRect
            {...handle}
            fill={colors.secondary}
            animatedProps={handleProps}
          />
          {PLATES.map((plate) => (
            <Plate
              key={`left-${plate.distance}`}
              plate={plate}
              side="left"
              progress={progress}
            />
          ))}
          {PLATES.map((plate) => (
            <Plate
              key={`right-${plate.distance}`}
              plate={plate}
              side="right"
              progress={progress}
            />
          ))}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
};

export default Dumbbell;

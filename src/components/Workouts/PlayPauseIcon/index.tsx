import { useEffect } from "react";
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const MORPH = { duration: 260, easing: Easing.bezier(0.65, 0, 0.35, 1) };

// Four corners for each half, as x and y in turns. The bars of the pause icon
// become the left and the right half of the triangle.
const PAUSE = [
  [6.5, 5, 9, 5, 9, 19, 6.5, 19],
  [15, 5, 17.5, 5, 17.5, 19, 15, 19],
];
// Its center of mass is in the middle and not its box, so it looks centered.
const PLAY = [
  [8, 4.5, 14, 8.25, 14, 15.75, 8, 19.5],
  [14, 8.25, 20, 12, 20, 12, 14, 15.75],
];

interface PlayPauseIconProps {
  isPlaying: boolean;
  size: number;
  color: string;
}

/** Shows what a press does; one icon turns into the other. */
const PlayPauseIcon: React.FC<PlayPauseIconProps> = ({
  isPlaying,
  size,
  color,
}) => {
  // 0 is pause, 1 is play
  const progress = useSharedValue(isPlaying ? 0 : 1);

  useEffect(() => {
    progress.value = withTiming(isPlaying ? 0 : 1, MORPH);
  }, [isPlaying, progress]);

  const animatedProps = useAnimatedProps(() => ({
    d: PAUSE.map((corners, half) => {
      const points = corners.map((from, i) =>
        interpolate(progress.value, [0, 1], [from, PLAY[half][i]]),
      );

      return `M${points.join(" ")}Z`;
    }).join(""),
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <AnimatedPath
        animatedProps={animatedProps}
        fill={color}
        // rounds the corners
        stroke={color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default PlayPauseIcon;

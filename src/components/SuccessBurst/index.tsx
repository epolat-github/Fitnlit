import { StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";

import { colors } from "../../theme";

const PIECE_COLORS = [colors.primary, "#FF8A75", "#8FDDB4", "#BDB2FA"];
const PIECES = Array.from({ length: 14 }, (_, index) => ({
  angle: (index / 14) * 2 * Math.PI,
  // every other one flies further, so that they do not form a circle
  distance: index % 2 === 0 ? 1 : 0.78,
  color: PIECE_COLORS[index % PIECE_COLORS.length],
  isRound: index % 3 === 0,
}));

type PieceData = (typeof PIECES)[number];

interface PieceProps extends PieceData {
  /** Goes from 0 to 1 once. */
  progress: SharedValue<number>;
  radius: number;
}

const Piece: React.FC<PieceProps> = ({
  progress,
  radius,
  angle,
  distance,
  color,
  isRound,
}) => {
  const style = useAnimatedStyle(() => {
    // from the edge of the badge
    const reach =
      radius * interpolate(progress.value, [0, 1], [0.7, 1.75]) * distance;

    return {
      opacity: interpolate(progress.value, [0, 0.1, 0.6, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: Math.cos(angle) * reach },
        // falls a little at the end
        {
          translateY:
            Math.sin(angle) * reach + 14 * progress.value * progress.value,
        },
        { rotate: `${angle + 2 * progress.value}rad` },
        { scale: interpolate(progress.value, [0, 0.3, 1], [0.4, 1, 0.6]) },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.piece,
        isRound ? styles.dot : styles.strip,
        { backgroundColor: color },
        style,
      ]}
    />
  );
};

interface SuccessBurstProps {
  progress: SharedValue<number>;
  /** Of the badge the pieces fly out of. */
  radius: number;
}

/** Confetti that flies out from behind a round badge. */
const SuccessBurst: React.FC<SuccessBurstProps> = ({ progress, radius }) => (
  <View style={styles.center} pointerEvents="none">
    {PIECES.map((piece) => (
      <Piece key={piece.angle} {...piece} progress={progress} radius={radius} />
    ))}
  </View>
);

export default SuccessBurst;

const styles = StyleSheet.create({
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  piece: {
    position: "absolute",
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  strip: {
    width: 14,
    height: 6,
    borderRadius: 3,
  },
});

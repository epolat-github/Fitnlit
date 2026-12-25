import { StyleSheet, View } from "react-native";
import Svg, { Line, Path } from "react-native-svg";

const INK = "#16151D";
const WIDTH = 24;

interface PointerProps {
  height?: number;
}

/** Marks the value in the middle of a tape or a dial. */
const Pointer: React.FC<PointerProps> = ({ height = 82 }) => (
  <View style={styles.container} pointerEvents="none">
    <Svg width={WIDTH} height={height}>
      <Path d="M0 0h24l-12 18z" fill={INK} />
      <Line
        x1={12}
        x2={12}
        y1={14}
        y2={height - 2}
        stroke={INK}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </Svg>
  </View>
);

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: "50%",
    marginLeft: -WIDTH / 2,
  },
});

export default Pointer;

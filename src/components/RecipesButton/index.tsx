import { Pressable } from "react-native";
import Svg, { Path } from "react-native-svg";

interface RecipesButtonProps {
  onPress: () => void;
}

const SIZE = 42;

/** Opens the recipes: a cookbook with a fork and a knife on its cover. */
const RecipesButton: React.FC<RecipesButtonProps> = ({ onPress }) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel="Tarifler"
    style={({ pressed }) => ({
      width: SIZE,
      height: SIZE,
      borderRadius: SIZE / 2,
      // same as the selected day
      backgroundColor: "#7165E3",
      justifyContent: "center",
      alignItems: "center",
      opacity: pressed ? 0.7 : 1,
    })}
  >
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* cover and pages */}
      <Path d="M19.5 17V4a1 1 0 0 0-1-1H7a2.5 2.5 0 0 0-2.5 2.5v13A2.5 2.5 0 0 0 7 21h12.5M19.5 17H7a2 2 0 0 0-2 2M19.5 17v4" />
      {/* fork and knife */}
      <Path d="M8.5 6v1.8a1.5 1.5 0 0 0 3 0V6M10 6v8M15.5 14V6c-1.3 1-1.8 2.6-1.8 4.6h1.8" />
    </Svg>
  </Pressable>
);

export default RecipesButton;

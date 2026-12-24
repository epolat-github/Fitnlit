import AntDesign from "@expo/vector-icons/AntDesign";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface CheckboxType {
  isChecked: boolean;
  color?: string;
  onPress?: () => void;
}

const Checkbox: React.FC<CheckboxType> = (props) => {
  const { onPress, isChecked, color = "green" } = props;

  return (
    <Animated.View entering={ZoomIn}>
      <AnimatedPressable
        key={String(isChecked)}
        onPress={onPress}
        style={{
          width: 25,
          height: 25,
          borderRadius: 13,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: color,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {isChecked && <AntDesign name="check-circle" size={25} color={color} />}
      </AnimatedPressable>
    </Animated.View>
  );
};

export default Checkbox;

import { ReactNode } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

import { LEAVE_DURATION } from "../../hooks/useContentSlide";

interface FadeProps {
  isVisible: boolean;
  children: ReactNode;
}

/** Fills its parent and fades, without removing what is in it. */
const Fade: React.FC<FadeProps> = ({ isVisible, children }) => {
  const style = useAnimatedStyle(() => ({
    opacity: withTiming(isVisible ? 1 : 0, {
      duration: isVisible ? 180 : LEAVE_DURATION,
    }),
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, style]}
      pointerEvents={isVisible ? "auto" : "none"}
      accessibilityElementsHidden={!isVisible}
      importantForAccessibility={isVisible ? "auto" : "no-hide-descendants"}
    >
      {children}
    </Animated.View>
  );
};

export default Fade;

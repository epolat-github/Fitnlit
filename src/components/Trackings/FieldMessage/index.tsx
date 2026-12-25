import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { spacing } from "../../../theme";

const DURATION = 260;

interface FieldMessageProps {
  /** Nothing is shown and no room is taken without it. */
  message?: string;
  isError?: boolean;
}

/** A line that opens below a field and moves what is under it along. */
const FieldMessage: React.FC<FieldMessageProps> = ({
  message,
  isError = false,
}) => {
  // the last message stays readable while the line closes
  const [shown, setShown] = useState({ message, isError });

  if (
    message !== undefined &&
    (message !== shown.message || isError !== shown.isError)
  ) {
    setShown({ message, isError });
  }

  const isOpen = message !== undefined;
  const contentHeight = useSharedValue(0);
  const progress = useDerivedValue(() =>
    withTiming(isOpen ? 1 : 0, {
      duration: DURATION,
      easing: Easing.inOut(Easing.ease),
    }),
  );

  // the room opens first, the text comes into it
  const style = useAnimatedStyle(() => ({
    height: contentHeight.value * progress.value,
    opacity: interpolate(progress.value, [0.35, 1], [0, 1], "clamp"),
  }));

  return (
    <Animated.View
      style={[styles.container, style]}
      accessibilityElementsHidden={!isOpen}
      importantForAccessibility={isOpen ? "auto" : "no-hide-descendants"}
    >
      <View
        style={styles.content}
        onLayout={({ nativeEvent }) => {
          contentHeight.value = nativeEvent.layout.height;
        }}
      >
        <Text
          style={[styles.text, shown.isError && styles.error]}
          accessibilityLiveRegion="polite"
        >
          {shown.message}
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
  // out of the layout, so that its full height is known while it is closed
  content: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingBottom: spacing.small,
  },
  text: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "500",
    color: "#9A4A00",
  },
  error: {
    color: "#C0152F",
  },
});

export default FieldMessage;

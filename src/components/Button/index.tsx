import { Pressable, PressableProps, TextStyle, ViewStyle } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeOutUp,
  interpolateColor,
  LayoutAnimationConfig,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import useIsInitialRender from "../../hooks/useIsInitialRender";
import { colors, spacing } from "../../theme";
import SkeletonLoader from "../SkeletonLoader";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ButtonProps extends Omit<PressableProps, "onPress"> {
  onPress?: () => void;
  textStyle?: TextStyle;
  containerStyle?: ViewStyle;
  text: string;
  disabled?: boolean;
  isLoading?: boolean;
}

const Button = (props: ButtonProps) => {
  const { containerStyle, textStyle, text, disabled, isLoading, ...rest } =
    props;

  const isInitialRender = useIsInitialRender();

  const scale = useSharedValue(1);
  const backgroundColor = useDerivedValue(() => {
    return disabled || isLoading
      ? withTiming(0, { duration: 300, easing: Easing.inOut(Easing.ease) })
      : withTiming(1, { duration: 300, easing: Easing.inOut(Easing.ease) });
  });

  const onPressIn = () => {
    scale.value = withTiming(0.95);
  };

  const onPressOut = () => {
    scale.value = withTiming(1);
  };

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: interpolateColor(
        backgroundColor.value,
        [0, 1],
        ["gray", containerStyle?.backgroundColor?.toString() ?? colors.primary],
      ),

      transform: [
        {
          scale: scale.value,
        },
      ],
    };
  });

  return (
    <AnimatedPressable
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={disabled || isLoading}
      accessibilityLabel={text}
      accessibilityState={{ disabled: disabled || isLoading, busy: isLoading }}
      style={[
        {
          height: 50,
          borderRadius: spacing.medium,
          width: "100%",
          justifyContent: "center",
          alignItems: "center",
        },
        containerStyle,
        buttonAnimatedStyle,
      ]}
      {...rest}
    >
      {/* The label only animates when it changes. Without this, a button that is
          removed stays on the screen until its label has faded out. */}
      <LayoutAnimationConfig skipExiting>
        {isLoading ? (
          <Animated.View entering={FadeInDown} exiting={FadeOutUp}>
            <SkeletonLoader
              style={{
                width: 90,
                height: 12,
                borderRadius: 6,
                backgroundColor: "#fff",
              }}
            />
          </Animated.View>
        ) : (
          <Animated.Text
            entering={isInitialRender ? undefined : FadeInDown}
            exiting={FadeOutUp}
            style={[
              {
                fontSize: 14,
                fontWeight: "500",
                color: "#fff",
              },
              textStyle,
            ]}
          >
            {text}
          </Animated.Text>
        )}
      </LayoutAnimationConfig>
    </AnimatedPressable>
  );
};

export default Button;

import { useMemo } from "react";
import { StyleProp, TextProps, TextStyle, View, ViewStyle } from "react-native";
import Animated, {
  Easing,
  LayoutAnimationConfig,
  SharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

const DISTANCE = 14;
const LEAVE_DURATION = 130;
const ENTER_DURATION = 320;
/** The old text is mostly gone before the new one can be read. */
const ENTER_DELAY = 120;

interface SwapTextProps extends Omit<TextProps, "children" | "style"> {
  children: string;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  /**
   * 1 moves the texts up and -1 down. A shared value, because the text that
   * leaves is not rendered again and would not get a new prop.
   */
  direction: SharedValue<1 | -1>;
  /** In ms. Lines that change together leave at once and enter in turn. */
  delay?: number;
  /**
   * The height of the line. With it the texts roll through the line like the
   * numbers of a counter, instead of fading.
   */
  rollHeight?: number;
}

/** A line of text: when it changes, the old one leaves as the new one enters. */
const SwapText: React.FC<SwapTextProps> = ({
  children,
  containerStyle,
  direction,
  delay = 0,
  rollHeight,
  ...rest
}) => {
  const { entering, exiting } = useMemo(() => {
    const isRolling = rollHeight !== undefined;
    const distance = rollHeight ?? DISTANCE;
    const hiddenOpacity = isRolling ? 1 : 0;
    // rolling texts push each other, so they move at the same time
    const enterDelay = isRolling ? delay : delay + ENTER_DELAY;
    const leaveDuration = isRolling ? ENTER_DURATION : LEAVE_DURATION;
    const leaveEasing = isRolling
      ? Easing.out(Easing.cubic)
      : Easing.in(Easing.quad);

    return {
      entering: () => {
        "worklet";
        const config = {
          duration: ENTER_DURATION,
          easing: Easing.out(Easing.cubic),
        };

        return {
          initialValues: {
            opacity: hiddenOpacity,
            transform: [{ translateY: direction.value * distance }],
          },
          animations: {
            opacity: withDelay(enterDelay, withTiming(1, config)),
            transform: [
              {
                translateY: withDelay(enterDelay, withTiming(0, config)),
              },
            ],
          },
        };
      },
      exiting: () => {
        "worklet";
        const config = {
          duration: leaveDuration,
          easing: leaveEasing,
        };

        return {
          initialValues: { opacity: 1, transform: [{ translateY: 0 }] },
          animations: {
            opacity: withTiming(hiddenOpacity, config),
            transform: [
              {
                translateY: withTiming(-direction.value * distance, config),
              },
            ],
          },
        };
      },
    };
  }, [delay, direction, rollHeight]);

  return (
    <View
      style={[
        rollHeight !== undefined && { height: rollHeight, overflow: "hidden" },
        containerStyle,
      ]}
    >
      {/* only changes are animated, not the opening and closing of the screen */}
      <LayoutAnimationConfig skipEntering skipExiting>
        <Animated.Text
          key={children}
          entering={entering}
          exiting={exiting}
          {...rest}
        >
          {children}
        </Animated.Text>
      </LayoutAnimationConfig>
    </View>
  );
};

export default SwapText;

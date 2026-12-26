import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

import { colors } from "../../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedPath = Animated.createAnimatedComponent(Path);

const HEIGHT = 50;
const PILL_WIDTH = 188;
const SHINE_WIDTH = 90;

const CHECK = "M15 26L22 33L36 18";
const CHECK_LENGTH = 32;

export type PurchaseStep = "idle" | "paying" | "paid";

/** How long the button needs to show that it is paid. */
export const PAID_MS = 750;

/** One of the three dots, they rise one after the other. */
const Dot: React.FC<{ wave: SharedValue<number>; index: number }> = ({
  wave,
  index,
}) => {
  const style = useAnimatedStyle(() => {
    const lift = Math.max(
      0,
      Math.sin(2 * Math.PI * (wave.value - index * 0.14)),
    );

    return {
      opacity: 0.55 + 0.45 * lift,
      transform: [{ translateY: -5 * lift }],
    };
  });

  return <Animated.View style={[styles.dot, style]} />;
};

interface PurchaseButtonProps {
  label: string;
  step: PurchaseStep;
  onPress: () => void;
}

/**
 * Tightens into a pill while the payment is taken, and into a circle with a
 * check when it is done.
 */
const PurchaseButton: React.FC<PurchaseButtonProps> = ({
  label,
  step,
  onPress,
}) => {
  const width = useSharedValue(0);
  const press = useSharedValue(1);
  const pay = useSharedValue(0);
  const done = useSharedValue(0);
  const check = useSharedValue(0);
  // go round and round while the payment is taken
  const wave = useSharedValue(0);
  const shine = useSharedValue(0);

  useEffect(() => {
    if (step === "paying") {
      pay.value = withTiming(1, WARP);
      wave.value = 0;
      wave.value = withRepeat(withTiming(1, WAVE), -1);
      shine.value = 0;
      shine.value = withDelay(200, withRepeat(withTiming(1, SHINE), -1));
      return;
    }

    if (step === "paid") {
      done.value = withTiming(1, WARP);
      check.value = withDelay(260, withTiming(1, CHECK_DRAWING));
      return;
    }

    pay.value = withTiming(0, WARP);
    done.value = withTiming(0, WARP);
    check.value = withTiming(0, { duration: 120 });
    cancelAnimation(wave);
    cancelAnimation(shine);
  }, [check, done, pay, shine, step, wave]);

  const shapeStyle = useAnimatedStyle(() => {
    const payWidth = interpolate(
      pay.value,
      [0, 1],
      [width.value, Math.min(PILL_WIDTH, width.value)],
      "extend",
    );
    // the most in the middle of a movement, nothing at its ends
    const squeeze =
      Math.sin(Math.PI * Math.min(pay.value, 1)) +
      Math.sin(Math.PI * Math.min(done.value, 1));

    return {
      width: interpolate(done.value, [0, 1], [payWidth, HEIGHT], "extend"),
      borderRadius: interpolate(pay.value, [0, 1], [12, HEIGHT / 2], "clamp"),
      transform: [
        { scaleX: press.value },
        { scaleY: press.value * (1 - 0.14 * squeeze) },
      ],
    };
  });

  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pay.value, [0, 0.4], [1, 0], "clamp"),
    transform: [{ scale: interpolate(pay.value, [0, 1], [1, 0.85], "clamp") }],
  }));
  const payingStyle = useAnimatedStyle(() => ({
    opacity:
      interpolate(pay.value, [0.45, 1], [0, 1], "clamp") *
      interpolate(done.value, [0, 0.35], [1, 0], "clamp"),
  }));
  const shineStyle = useAnimatedStyle(() => ({
    opacity: interpolate(done.value, [0, 0.35], [1, 0], "clamp") * pay.value,
    transform: [
      {
        translateX: interpolate(
          shine.value,
          [0, 1],
          [-SHINE_WIDTH, PILL_WIDTH],
        ),
      },
      { skewX: "-20deg" },
    ],
  }));
  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - check.value),
    // a round cap is a dot even when nothing is drawn
    opacity: check.value > 0 ? 1 : 0,
  }));

  return (
    <View
      style={styles.slot}
      onLayout={({ nativeEvent }) => {
        width.value = nativeEvent.layout.width;
      }}
    >
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          press.value = withTiming(0.96);
        }}
        onPressOut={() => {
          press.value = withTiming(1);
        }}
        disabled={step !== "idle"}
        accessibilityRole="button"
        accessibilityLabel={step === "idle" ? label : "Ödeme alınıyor"}
        accessibilityState={{
          busy: step === "paying",
          disabled: step !== "idle",
        }}
        style={[styles.shape, shapeStyle]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            styles.shine,
            shineStyle,
            {
              experimental_backgroundImage:
                "linear-gradient(to right, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0))",
            },
          ]}
        />

        <Animated.Text
          style={[styles.label, labelStyle]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.15}
        >
          {label}
        </Animated.Text>

        <Animated.View style={[styles.paying, payingStyle]}>
          <Animated.Text style={styles.payingText} maxFontSizeMultiplier={1.15}>
            Ödeme alınıyor
          </Animated.Text>
          <View style={styles.dots}>
            {[0, 1, 2].map((index) => (
              <Dot key={index} index={index} wave={wave} />
            ))}
          </View>
        </Animated.View>

        <View style={styles.check} pointerEvents="none">
          <Svg width={HEIGHT} height={HEIGHT} viewBox="0 0 50 50">
            <AnimatedPath
              d={CHECK}
              fill="none"
              stroke="#fff"
              strokeWidth={4.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={CHECK_LENGTH}
              animatedProps={checkProps}
            />
          </Svg>
        </View>
      </AnimatedPressable>
    </View>
  );
};

export default PurchaseButton;

// goes a little too far and settles
const WARP = { duration: 480, easing: Easing.bezier(0.34, 1.35, 0.64, 1) };
const CHECK_DRAWING = { duration: 280, easing: Easing.out(Easing.cubic) };
const WAVE = { duration: 1100, easing: Easing.linear };
const SHINE = { duration: 1300, easing: Easing.inOut(Easing.quad) };

const styles = StyleSheet.create({
  slot: {
    flex: 1,
    height: HEIGHT,
    alignItems: "center",
  },
  shape: {
    height: HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: colors.primary,
  },
  shine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: SHINE_WIDTH,
  },
  // wider than the pill, the button must not wrap it while it shrinks
  label: {
    position: "absolute",
    width: 240,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  paying: {
    position: "absolute",
    width: PILL_WIDTH,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  payingText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
  },
  dots: {
    flexDirection: "row",
    gap: 4,
    paddingTop: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: "#fff",
  },
  check: {
    position: "absolute",
  },
});

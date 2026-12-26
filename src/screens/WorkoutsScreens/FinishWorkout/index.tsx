import { useNavigation, useRoute } from "@react-navigation/native";
import { useCallback, useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

import SuccessBurst from "../../../components/SuccessBurst";
import { useSnackbarContext } from "../../../context/SnackbarContext";
import { useHaptics } from "../../../hooks/useHaptics";
import {
  WorkoutsStackNavigationRouteProp,
  WorkoutsStackNavigationType,
} from "../../../navigation/WorkoutsStackNavigator";
import { useHome } from "../../../queries/home";
import {
  useCompleteWorkout,
  useWorkoutDay,
} from "../../../queries/workoutPlan";
import { colors, spacing } from "../../../theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedPath = Animated.createAnimatedComponent(Path);

// Both states take the same place, so the sheet keeps its size while the button
// turns into the badge.
const CONTENT_HEIGHT = 230;
const BUTTON = { top: 120, height: 52, radius: 14 };
const BADGE = { top: 10, size: 108 };
const SUCCESS_TEXT_TOP = BADGE.top + BADGE.size + 24;

const CHECK = "M30 56L47 72L78 38";
const CHECK_LENGTH = 72;

/** How long the congratulation stays. */
const SUCCESS_MS = 2600;

/**
 * Asks before the workout of today is completed, the API cannot take it back.
 * Then the button turns into a badge, and the sheet leads back to the day.
 */
const FinishWorkout = () => {
  const navigation =
    useNavigation<WorkoutsStackNavigationType<"FinishWorkout">>();
  const {
    params: { date },
  } = useRoute<WorkoutsStackNavigationRouteProp<"FinishWorkout">>();
  const { bottom } = useSafeAreaInsets();

  const { showSnackbar } = useSnackbarContext();
  const { runImpactHaptic, runSuccessHaptic } = useHaptics();
  const { data: home } = useHome();
  const { mutateAsync: completeWorkout } = useCompleteWorkout();
  const exerciseCount =
    useWorkoutDay(date)?.boughtProgramDetailDTOs.length ?? 0;

  const [step, setStep] = useState<"asking" | "saving" | "done">("asking");

  const width = useSharedValue(0);
  const press = useSharedValue(1);
  // the button becomes a circle
  const collapse = useSharedValue(0);
  // the circle beats until the server has answered
  const beat = useSharedValue(0);
  // the circle rises and becomes the badge
  const rise = useSharedValue(0);
  const check = useSharedValue(0);
  const burst = useSharedValue(0);
  const text = useSharedValue(0);

  const finish = async () => {
    setStep("saving");
    // it cannot be pulled away in the middle of it
    navigation.setOptions({ gestureEnabled: false });
    runImpactHaptic("Light");
    collapse.value = withTiming(1, COLLAPSE);
    beat.value = withDelay(
      COLLAPSE.duration,
      withRepeat(withTiming(1, { duration: 450 }), -1, true),
    );

    try {
      await Promise.all([
        completeWorkout({
          boughtProgramId: home?.selectedBoughtProgramId ?? undefined,
          date,
          index: 0,
        }),
        // a quick answer must not cut the first half of the movement
        new Promise((resolve) => setTimeout(resolve, COLLAPSE.duration)),
      ]);

      setStep("done");
    } catch (err: any) {
      cancelAnimation(beat);
      beat.value = withTiming(0);
      collapse.value = withTiming(0, COLLAPSE);
      navigation.setOptions({ gestureEnabled: true });
      setStep("asking");
      showSnackbar(err?.message, { variant: "error" });
    }
  };

  const isDone = step === "done";

  useEffect(() => {
    if (!isDone) return;

    cancelAnimation(beat);
    beat.value = withTiming(0, { duration: 150 });
    rise.value = withTiming(1, RISE);
    check.value = withDelay(330, withTiming(1, CHECK_DRAWING));
    burst.value = withDelay(300, withTiming(1, BURST));
    text.value = withDelay(260, withTiming(1, TEXT));
    AccessibilityInfo.announceForAccessibility(
      "Tebrikler! Bugünkü antrenmanı tamamladınız.",
    );

    const haptic = setTimeout(runSuccessHaptic, 330);

    return () => clearTimeout(haptic);
  }, [beat, burst, check, isDone, rise, runSuccessHaptic, text]);

  /** The day is right below the sheet, or below the player. */
  const leave = useCallback(() => {
    const { routes } = navigation.getState();

    navigation.pop(routes.at(-2)?.name === "WorkoutHelper" ? 2 : 1);
  }, [navigation]);

  useEffect(() => {
    if (!isDone) return;

    const timeout = setTimeout(leave, SUCCESS_MS);

    return () => clearTimeout(timeout);
  }, [isDone, leave]);

  const shapeStyle = useAnimatedStyle(() => {
    const size = interpolate(
      rise.value,
      [0, 1],
      [BUTTON.height, BADGE.size],
      "extend",
    );
    const shapeWidth = interpolate(collapse.value, [0, 1], [width.value, size]);

    return {
      width: shapeWidth,
      height: size,
      left: (width.value - shapeWidth) / 2,
      top: interpolate(rise.value, [0, 1], [BUTTON.top, BADGE.top], "extend"),
      borderRadius: interpolate(
        collapse.value,
        [0, 1],
        [BUTTON.radius, size / 2],
      ),
      transform: [{ scale: press.value * (1 + 0.1 * beat.value) }],
    };
  });

  const labelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(collapse.value, [0, 0.4], [1, 0], "clamp"),
  }));
  const askingStyle = useAnimatedStyle(() => ({
    opacity: interpolate(collapse.value, [0, 0.7], [1, 0], "clamp"),
    transform: [{ translateY: -10 * collapse.value }],
  }));
  const successStyle = useAnimatedStyle(() => ({
    opacity: text.value,
    transform: [{ translateY: 14 * (1 - text.value) }],
  }));
  const checkProps = useAnimatedProps(() => ({
    strokeDashoffset: CHECK_LENGTH * (1 - check.value),
    // a round cap is a dot even when nothing is drawn
    opacity: check.value > 0 ? 1 : 0,
  }));

  const isAsking = step === "asking";

  return (
    <Pressable
      disabled={!isDone}
      onPress={leave}
      accessible={false}
      style={[
        styles.container,
        // iOS keeps the sheet above the edge of the screen itself
        { paddingBottom: Platform.OS === "ios" ? 0 : bottom + spacing.small },
      ]}
    >
      <View
        style={styles.content}
        onLayout={({ nativeEvent }) => {
          width.value = nativeEvent.layout.width;
        }}
      >
        <Animated.View
          style={[styles.texts, askingStyle]}
          accessibilityElementsHidden={!isAsking}
          importantForAccessibility={isAsking ? "auto" : "no-hide-descendants"}
        >
          <Text style={styles.title} maxFontSizeMultiplier={1.15}>
            Antrenmanı tamamladınız mı?
          </Text>
          <Text style={styles.description} maxFontSizeMultiplier={1.15}>
            Bugünkü antrenmanın tamamı yapıldı olarak kaydedilecek. Bu işlem
            geri alınamaz.
          </Text>
        </Animated.View>

        <Animated.View style={[styles.cancel, askingStyle]}>
          <Pressable
            onPress={navigation.goBack}
            disabled={!isAsking}
            accessibilityRole="button"
            hitSlop={spacing.tiny}
            style={styles.cancelButton}
          >
            <Text style={styles.cancelText} maxFontSizeMultiplier={1.15}>
              Henüz değil
            </Text>
          </Pressable>
        </Animated.View>

        <View style={styles.burst}>
          <SuccessBurst progress={burst} radius={BADGE.size / 2} />
        </View>

        <AnimatedPressable
          onPress={finish}
          onPressIn={() => {
            press.value = withTiming(0.96);
          }}
          onPressOut={() => {
            press.value = withTiming(1);
          }}
          disabled={!isAsking}
          accessibilityRole="button"
          accessibilityLabel="Evet, tamamladım"
          accessibilityState={{ busy: step === "saving" }}
          accessibilityElementsHidden={isDone}
          style={[styles.shape, shapeStyle]}
        >
          <Animated.Text
            style={[styles.label, labelStyle]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.15}
          >
            Evet, tamamladım
          </Animated.Text>
          <View style={styles.check}>
            <Svg width="100%" height="100%" viewBox="0 0 108 108">
              <AnimatedPath
                d={CHECK}
                fill="none"
                stroke="#fff"
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={CHECK_LENGTH}
                animatedProps={checkProps}
              />
            </Svg>
          </View>
        </AnimatedPressable>

        <Animated.View
          style={[styles.texts, styles.successTexts, successStyle]}
          pointerEvents="none"
          accessibilityElementsHidden={!isDone}
          importantForAccessibility={isDone ? "auto" : "no-hide-descendants"}
        >
          <Text style={styles.successTitle} maxFontSizeMultiplier={1.15}>
            Tebrikler!
          </Text>
          <Text style={styles.description} maxFontSizeMultiplier={1.15}>
            Bugünkü {exerciseCount} egzersizin hepsini tamamladınız.
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
};

export default FinishWorkout;

const COLLAPSE = { duration: 320, easing: Easing.bezier(0.65, 0, 0.35, 1) };
// goes a little too far and settles
const RISE = { duration: 560, easing: Easing.bezier(0.34, 1.4, 0.64, 1) };
const CHECK_DRAWING = { duration: 340, easing: Easing.out(Easing.cubic) };
const BURST = { duration: 1000, easing: Easing.out(Easing.cubic) };
const TEXT = { duration: 360, easing: Easing.out(Easing.cubic) };

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    paddingHorizontal: spacing.large,
    paddingTop: 36,
  },
  content: {
    height: CONTENT_HEIGHT,
  },
  texts: {
    gap: spacing.small,
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
    textAlign: "center",
    color: colors.text,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    color: colors.textMuted,
  },
  shape: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  // wider than the circle, the button must not wrap it while it shrinks
  label: {
    position: "absolute",
    width: 220,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  check: {
    ...StyleSheet.absoluteFill,
  },
  cancel: {
    position: "absolute",
    top: BUTTON.top + BUTTON.height + spacing.small,
    left: 0,
    right: 0,
  },
  cancelButton: {
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
  burst: {
    position: "absolute",
    top: BADGE.top,
    left: 0,
    right: 0,
    height: BADGE.size,
  },
  successTexts: {
    position: "absolute",
    top: SUCCESS_TEXT_TOP,
    left: 0,
    right: 0,
  },
  successTitle: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "700",
    color: colors.primary,
  },
});

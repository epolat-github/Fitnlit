import { useKeepAwake } from "expo-keep-awake";
import { useEffect, useRef, useState } from "react";
import { AppState, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { useHaptics } from "../../../hooks/useHaptics";
import useRestSound, {
  REST_SOUND_BEATS_MS,
} from "../../../hooks/useRestSound";
import { colors } from "../../../theme";
import {
  askRestNotificationPermission,
  scheduleRestNotification,
} from "../../../utils/restNotification";
import { formatCountdown } from "../../../utils/workouts";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE = 236;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

const TICK_MS = 200;
/** The last seconds can be felt, the phone may be on the floor. */
const FELT_SECONDS = 3;

const [FIRST_BEAT_MS, SECOND_BEAT_MS] = REST_SOUND_BEATS_MS;

export interface Rest {
  /**
   * Counts to a moment and not down from a number: the timer stops while the
   * app is in the background, the rest does not.
   */
  endsAt: number;
  /** In seconds, with the time that was added. */
  total: number;
}

interface RestTimerProps {
  rest: Rest;
  /** Named in the notification when the app is not on the screen. */
  nextExerciseName: string;
  sound: ReturnType<typeof useRestSound>;
  onFinish: () => void;
}

/** Counts down the rest after an exercise. */
const RestTimer: React.FC<RestTimerProps> = ({
  rest: { endsAt, total },
  nextExerciseName,
  sound,
  onFinish,
}) => {
  // no video plays now, the phone would lock itself during a long rest
  useKeepAwake();

  const { runImpactHaptic } = useHaptics();

  const [remaining, setRemaining] = useState(() =>
    Math.ceil((endsAt - Date.now()) / 1000),
  );

  const fill = useSharedValue(1);

  const finish = useRef(onFinish);
  useEffect(() => {
    finish.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const tick = () => {
      const left = Math.max(endsAt - Date.now(), 0);

      setRemaining(Math.ceil(left / 1000));
      fill.value = withTiming(Math.min(left / (total * 1000), 1), {
        duration: TICK_MS,
        easing: Easing.linear,
      });

      if (left === 0) {
        clearInterval(interval);
        finish.current();
      }
    };

    const interval = setInterval(tick, TICK_MS);
    tick();

    return () => clearInterval(interval);
  }, [endsAt, fill, total]);

  useEffect(() => {
    if (remaining === 0) {
      // felt together with the two beats of the sound
      runImpactHaptic("Medium");
      setTimeout(
        () => runImpactHaptic("Light"),
        SECOND_BEAT_MS - FIRST_BEAT_MS,
      );
    } else if (remaining <= FELT_SECONDS) {
      runImpactHaptic("Light");
    }
  }, [remaining, runImpactHaptic]);

  // starts early, so that its first beat comes at the end of the rest
  useEffect(() => {
    const timeout = setTimeout(
      () => {
        // late when the app was away, the notification has already told it
        const isOnTime = Date.now() < endsAt;
        if (isOnTime && AppState.currentState === "active") sound.play();
      },
      Math.max(endsAt - Date.now() - FIRST_BEAT_MS, 0),
    );

    return () => {
      clearTimeout(timeout);
      // skipped or extended at the last moment
      if (Date.now() < endsAt) sound.stop();
    };
  }, [endsAt, sound]);

  useEffect(() => {
    askRestNotificationPermission();
  }, []);

  // Only there while the app is not on the screen: Expo Go also shows it over
  // the open app, where the timer already tells it.
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") {
        scheduleRestNotification(endsAt, nextExerciseName);
      }
    });

    return () => subscription.remove();
  }, [endsAt, nextExerciseName]);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: LENGTH * (1 - fill.value),
  }));

  return (
    <View style={styles.ring}>
      <Svg width={SIZE} height={SIZE} style={styles.circles}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={colors.tint}
          strokeWidth={STROKE}
        />
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={colors.primary}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          animatedProps={ringProps}
        />
      </Svg>

      <Text
        style={styles.time}
        accessibilityRole="timer"
        accessibilityLabel={`${remaining} saniye kaldı`}
      >
        {formatCountdown(remaining)}
      </Text>
    </View>
  );
};

export default RestTimer;

const styles = StyleSheet.create({
  ring: {
    alignSelf: "center",
    width: SIZE,
    height: SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  // starts at the top instead of the right
  circles: {
    position: "absolute",
    transform: [{ rotate: "-90deg" }],
  },
  time: {
    fontSize: 56,
    fontWeight: "700",
    letterSpacing: -1,
    color: colors.text,
    fontVariant: ["tabular-nums"],
  },
});

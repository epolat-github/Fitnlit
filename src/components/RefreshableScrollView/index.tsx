import { ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import {
  GestureDetector,
  useNativeGesture,
  usePanGesture,
  useSimultaneousGestures,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import Dumbbell, { PARTS_DRAWN_AT } from "./Dumbbell";
import { useHaptics } from "../../hooks/useHaptics";

/** Releasing after this distance refreshes; the page also waits there. */
const REFRESH_DISTANCE = 88;
const MAX_DISTANCE = 180;
const LIFT_DURATION = 450;
/** One full lift, so that a quick answer does not cut the animation short. */
const MIN_REFRESH_DURATION = 2 * LIFT_DURATION;

interface RefreshableScrollViewProps {
  children: ReactNode;
  onRefresh: () => Promise<unknown>;
  style?: ViewStyle;
  /** The page goes back to its top when this changes, e.g. the shown day. */
  contentKey?: string | number;
  /** The page opens at this position and slides when it changes. */
  scrollToY?: number;
  /** Needs a background, it covers the dumbbell. White by default. */
  contentContainerStyle?: ViewStyle;
}

/**
 * Pulling the page down draws a dumbbell behind it, which is lifted until the
 * refresh ends. The pull is our own gesture and not the overscroll of the list,
 * because Android has none.
 */
const RefreshableScrollView: React.FC<RefreshableScrollViewProps> = ({
  children,
  onRefresh,
  style,
  contentKey,
  scrollToY,
  contentContainerStyle,
}) => {
  const haptics = useHaptics();

  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  const pull = useSharedValue(0);
  const lift = useSharedValue(0);
  const isRefreshing = useSharedValue(false);
  // where the finger was when the page reached its top
  const pullStartY = useSharedValue<number | null>(null);

  const progress = useDerivedValue(() =>
    isRefreshing.value ? 1 : Math.min(pull.value / REFRESH_DISTANCE, 1),
  );

  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    scrollY.value = 0;
  }, [contentKey, scrollRef, scrollY]);

  const hasOpened = useRef(false);

  useEffect(() => {
    if (scrollToY === undefined) return;

    scrollRef.current?.scrollTo({ y: scrollToY, animated: hasOpened.current });
    hasOpened.current = true;
  }, [scrollRef, scrollToY]);

  const refresh = async () => {
    try {
      await Promise.all([
        onRefresh(),
        new Promise((resolve) => setTimeout(resolve, MIN_REFRESH_DURATION)),
      ]);
    } finally {
      lift.value = withTiming(0, { duration: 200 });
      pull.value = withTiming(0, { duration: 350 }, () => {
        isRefreshing.value = false;
      });
    }
  };

  const panGesture = usePanGesture({
    activeOffsetY: 8,
    failOffsetX: [-20, 20],
    onActivate: () => {
      "worklet";
      pullStartY.value = null;
    },
    onUpdate: ({ absoluteY }) => {
      "worklet";
      if (isRefreshing.value) return;

      if (scrollY.value > 0 && pull.value === 0) {
        pullStartY.value = null;
        return;
      }

      const startY = pullStartY.value ?? absoluteY;
      const distance = Math.max(absoluteY - startY, 0);

      pullStartY.value = Math.min(startY, absoluteY);
      // gets heavier the further it is pulled
      pull.value = MAX_DISTANCE * (1 - Math.exp(-distance / MAX_DISTANCE));
    },
    onFinalize: () => {
      "worklet";
      if (isRefreshing.value || pull.value === 0) return;

      if (pull.value < REFRESH_DISTANCE) {
        pull.value = withTiming(0, { duration: 250 });
        return;
      }

      isRefreshing.value = true;
      pull.value = withTiming(REFRESH_DISTANCE, { duration: 200 });
      lift.value = withRepeat(
        withSequence(
          withTiming(1, {
            duration: LIFT_DURATION,
            easing: Easing.out(Easing.cubic),
          }),
          withTiming(0, {
            duration: LIFT_DURATION,
            easing: Easing.in(Easing.cubic),
          }),
        ),
        -1,
      );
      scheduleOnRN(refresh);
    },
  });
  const nativeGesture = useNativeGesture();
  const gesture = useSimultaneousGestures(panGesture, nativeGesture);

  // a tick for every part that is put on, a stronger one for the last
  useAnimatedReaction(
    () => PARTS_DRAWN_AT.filter((drawnAt) => progress.value >= drawnAt).length,
    (parts, previousParts) => {
      if (previousParts === null || parts <= previousParts) return;

      scheduleOnRN(
        haptics.runImpactHaptic,
        parts === PARTS_DRAWN_AT.length ? "Medium" : "Light",
      );
    },
  );

  // a soft thud whenever the dumbbell lands
  useAnimatedReaction(
    () => lift.value > 0.1,
    (isUp, wasUp) => {
      if (wasUp && !isUp) scheduleOnRN(haptics.runImpactHaptic, "Soft");
    },
  );

  const onScroll = useAnimatedScrollHandler((event) => {
    // pushing the page back up must not scroll it at the same time
    if (pull.value > 0 && !isRefreshing.value) {
      if (event.contentOffset.y > 0) scrollTo(scrollRef, 0, 0, false);
      return;
    }

    scrollY.value = event.contentOffset.y;
  });

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pull.value }],
  }));

  // stays in the middle of the opened gap
  const loaderStyle = useAnimatedStyle(() => ({
    opacity: pull.value > 0 ? 1 : 0,
    transform: [{ translateY: (pull.value - REFRESH_DISTANCE) / 2 }],
  }));

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[styles.loader, loaderStyle]}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Dumbbell progress={progress} lift={lift} />
      </Animated.View>

      <GestureDetector gesture={gesture}>
        <Animated.ScrollView
          ref={scrollRef}
          // keeps the end of the page above the floating tab bar on iOS
          contentInsetAdjustmentBehavior="automatic"
          onScroll={onScroll}
          scrollEventThrottle={16}
          bounces={false}
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[styles.content, contentContainerStyle, contentStyle]}
          >
            {children}
          </Animated.View>
        </Animated.ScrollView>
      </GestureDetector>
    </View>
  );
};

export default RefreshableScrollView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  loader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: REFRESH_DISTANCE,
    justifyContent: "center",
    alignItems: "center",
  },
  // covers the dumbbell until the page is pulled down
  content: {
    backgroundColor: "#fff",
  },
});

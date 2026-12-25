import { useCallback, useRef } from "react";
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export const LEAVE_DURATION = 110;
const ENTER_DURATION = 260;
const DISTANCE = 32;

export const getSlideStyle = (place: number) => {
  "worklet";
  return {
    opacity: 1 - Math.abs(place),
    transform: [{ translateX: place * DISTANCE }],
  };
};

/**
 * Slides content out, lets it be replaced while it cannot be seen, and slides
 * the new content in from the other side.
 */
const useContentSlide = () => {
  // 0 in its place, -1 gone to the left, 1 gone to the right
  const place = useSharedValue(0);
  const replaceContent = useRef<() => void>(undefined);

  const enter = useCallback(
    (direction: 1 | -1) => {
      replaceContent.current?.();

      // after the new content is drawn
      requestAnimationFrame(() => {
        place.value = withSequence(
          withTiming(direction, { duration: 0 }),
          withTiming(0, {
            duration: ENTER_DURATION,
            easing: Easing.out(Easing.cubic),
          }),
        );
      });
    },
    [place],
  );

  const slide = useCallback(
    (direction: 1 | -1, replace: () => void) => {
      replaceContent.current = replace;

      // Waits for the animation and not for a timer: a busy JS thread would
      // replace the content before it is gone.
      place.value = withTiming(
        -direction,
        { duration: LEAVE_DURATION },
        (isFinished) => {
          if (isFinished) scheduleOnRN(enter, direction);
        },
      );
    },
    [enter, place],
  );

  const contentStyle = useAnimatedStyle(() => getSlideStyle(place.value));

  return { slide, place, contentStyle };
};

export default useContentSlide;

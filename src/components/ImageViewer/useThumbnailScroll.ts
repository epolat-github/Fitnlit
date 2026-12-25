import Animated, {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useScrollOffset,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { mix } from "./utils";

/**
 * Keeps a row of thumbnails at the image that is shown in the viewer: it moves
 * together with the finger that swipes to the next one.
 *
 * @param offsets How far the row is scrolled for each image. Not further than
 * it can go, or it would wait for the finger there.
 */
export const useThumbnailScroll = (offsets: number[]) => {
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollOffset = useScrollOffset(scrollRef);
  const position = useSharedValue(-1);
  const target = useSharedValue(0);

  useAnimatedReaction(
    () => position.value,
    (current, previous) => {
      if (current < 0 || offsets.length === 0) return;

      const index = Math.floor(current);
      const offset = mix(
        offsets[index],
        offsets[Math.min(index + 1, offsets.length - 1)],
        current - index,
      );

      // the pressed one can be half out of the row
      if (previous === null || previous < 0) {
        target.value = scrollOffset.value;
        target.value = withTiming(offset, { duration: 400 });
        return;
      }

      target.value = offset;
    },
    [offsets],
  );

  useAnimatedReaction(
    () => target.value,
    (current, previous) => {
      if (position.value < 0 || current === previous) return;

      scrollTo(scrollRef, current, 0, false);
    },
  );

  return { scrollRef, position };
};

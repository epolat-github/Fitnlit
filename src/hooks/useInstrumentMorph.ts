import { useCallback, useEffect, useState } from "react";
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { InstrumentReading } from "../components/Trackings/InstrumentMorph";

const DURATION = 420;

interface Morph {
  tape: InstrumentReading;
  scale: InstrumentReading;
  isToScale: boolean;
}

/**
 * Bends the tape into the scale and back. The real ones are hidden meanwhile
 * and take over again at the end, they are much lighter to move.
 */
const useInstrumentMorph = (isScaleFirst: boolean) => {
  // 0 is the tape, 1 the scale
  const bend = useSharedValue(isScaleFirst ? 1 : 0);
  const isMorphing = useSharedValue(false);
  const [morph, setMorph] = useState<Morph>();

  // starts after the readings are drawn
  useEffect(() => {
    if (!morph) return;

    const frame = requestAnimationFrame(() => {
      isMorphing.value = true;
      bend.value = withTiming(
        morph.isToScale ? 1 : 0,
        { duration: DURATION, easing: Easing.inOut(Easing.cubic) },
        (isFinished) => {
          if (isFinished) isMorphing.value = false;
        },
      );
    });

    return () => cancelAnimationFrame(frame);
  }, [bend, isMorphing, morph]);

  /** Changes to the other one at once, for when neither can be seen. */
  const switchTo = useCallback(
    (isToScale: boolean) => {
      bend.value = isToScale ? 1 : 0;
    },
    [bend],
  );

  const morphStyle = useAnimatedStyle(() => ({
    opacity: isMorphing.value ? 1 : 0,
  }));
  const tapeStyle = useAnimatedStyle(() => ({
    opacity: !isMorphing.value && bend.value < 0.5 ? 1 : 0,
  }));
  const scaleStyle = useAnimatedStyle(() => ({
    opacity: !isMorphing.value && bend.value >= 0.5 ? 1 : 0,
  }));

  return {
    bend,
    morph,
    startMorph: setMorph,
    switchTo,
    morphStyle,
    tapeStyle,
    scaleStyle,
  };
};

export default useInstrumentMorph;

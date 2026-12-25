import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "react-native-reanimated";

import { formatGoalValue } from "../../utils/goals";

interface AnimatedNumberProps {
  value: number;
}

// the same as the progress bar and the rings next to it
const DURATION_MS = 600;

/** A number that counts to its new value. Has to be used inside a Text. */
const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value }) => {
  const isMotionReduced = useReducedMotion();
  const [shown, setShown] = useState(value);
  // where the next count starts, also when the value changes halfway
  const shownRef = useRef(value);

  useEffect(() => {
    const from = shownRef.current;

    if (from === value) return;

    const show = (next: number) => {
      shownRef.current = next;
      setShown(next);
    };

    const start = performance.now();
    let frame: number;

    const step = () => {
      const elapsed = Math.max(performance.now() - start, 0);
      const progress = isMotionReduced ? 1 : Math.min(elapsed / DURATION_MS, 1);

      if (progress === 1) {
        show(value);
        return;
      }

      const eased = 1 - (1 - progress) ** 3;

      show(Math.round(from + (value - from) * eased));
      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, [isMotionReduced, value]);

  return <>{formatGoalValue(shown)}</>;
};

export default AnimatedNumber;

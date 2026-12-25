import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

const OPENED_KEY = "hasOpenedMeasurement";

/**
 * Whether to show that the measurement cards can be pressed: only until one of
 * them is opened for the first time on this device.
 */
const useMeasurementHint = () => {
  // nothing is shown before the answer is known
  const [isHintNeeded, setIsHintNeeded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(OPENED_KEY)
      .then((hasOpened) => setIsHintNeeded(!hasOpened))
      // only a hint, the cards work without it
      .catch(() => {});
  }, []);

  const completeHint = useCallback(() => {
    setIsHintNeeded(false);
    AsyncStorage.setItem(OPENED_KEY, "true").catch(() => {});
  }, []);

  return { isHintNeeded, completeHint };
};

export default useMeasurementHint;

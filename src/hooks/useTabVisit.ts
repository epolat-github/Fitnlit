import { useNavigation } from "@react-navigation/native";
import { useEffect, useRef, useState } from "react";

/**
 * Counts the visits to the tab of a screen, undefined while another tab is
 * open. Going to a screen in the same tab and back is not a new visit.
 */
const useTabVisit = () => {
  const tabNavigation = useNavigation().getParent();

  const visits = useRef(1);
  const [visit, setVisit] = useState<number | undefined>(
    (tabNavigation?.isFocused() ?? true) ? 1 : undefined,
  );

  useEffect(() => {
    if (!tabNavigation) return;

    const removeFocus = tabNavigation.addListener("focus", () => {
      setVisit((current) => current ?? ++visits.current);
    });
    const removeBlur = tabNavigation.addListener("blur", () => {
      setVisit(undefined);
    });

    return () => {
      removeFocus();
      removeBlur();
    };
  }, [tabNavigation]);

  return visit;
};

export default useTabVisit;

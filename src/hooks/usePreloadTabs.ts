import { useNavigation } from "@react-navigation/native";
import { useEffect } from "react";

import { TabNavigatorNavigationType } from "../navigation/TabNavigator";

const TABS = [
  "WorkoutsStack",
  "MealsStack",
  "TrackingStack",
  "GoalsStack",
] as const;

/** Lets the first screen settle, then builds one tab at a time. */
const START_DELAY = 400;
const TAB_DELAY = 250;

/**
 * Builds the other tabs behind the open one. The system shows a tab at once
 * when it is pressed, and one that has not been built yet is a blank page.
 */
const usePreloadTabs = (isReady: boolean) => {
  const tabs =
    useNavigation().getParent<TabNavigatorNavigationType<"HomeStack">>();

  useEffect(() => {
    if (!isReady || !tabs) return;

    const timeouts = TABS.map((tab, index) =>
      setTimeout(() => tabs.preload(tab), START_DELAY + index * TAB_DELAY),
    );

    return () => timeouts.forEach(clearTimeout);
  }, [isReady, tabs]);
};

export default usePreloadTabs;

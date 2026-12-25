import { useNavigation } from "@react-navigation/native";
import { useEffect } from "react";

/**
 * Removes the gray shade iOS 26 draws at the bottom of a list behind the
 * shrunk tab bar.
 *
 * The option only reaches a list that is already there when it changes, so it
 * is set after the first render and not in the navigator.
 */
const useHiddenBottomEdge = () => {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ scrollEdgeEffects: { bottom: "hidden" } });
  }, [navigation]);
};

export default useHiddenBottomEdge;

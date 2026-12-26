import {
  NavigationProp,
  ParamListBase,
  useNavigation,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";

/**
 * For a list that starts with a photo under the transparent header.
 *
 * react-native-screens looks for a list that is the first element of the
 * screen. While the screen opens it must not find this one: it would make room
 * for the header, and the photo belongs under it. Render an empty
 * `<View collapsable={false} />` before the list until this is true. A view
 * around them must have no background, the list is not found inside it.
 */
const usePhotoUnderHeader = (isPageShown: boolean) => {
  const navigation = useNavigation() as NavigationProp<ParamListBase> &
    NativeStackNavigationProp<ParamListBase>;
  const [isOpened, setIsOpened] = useState(false);

  useEffect(
    () => navigation.addListener("transitionEnd", () => setIsOpened(true)),
    [navigation],
  );

  // After that it has to: iOS 26 fades the page out under the header, and the
  // photo behind it would show through.
  useEffect(() => {
    if (!isOpened || !isPageShown) return;

    // In the same update the empty view would still be the first element.
    const timeout = setTimeout(() => {
      navigation.setOptions({ scrollEdgeEffects: { top: "hidden" } });
    }, 50);

    return () => clearTimeout(timeout);
  }, [isOpened, isPageShown, navigation]);

  return isOpened;
};

export default usePhotoUnderHeader;

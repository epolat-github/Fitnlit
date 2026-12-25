import Feather from "@expo/vector-icons/Feather";
import { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { Platform, Pressable, StyleSheet } from "react-native";

import { lightStatusBarOptions } from "./statusBarOptions";
import { colors } from "../theme";

interface AndroidButtonProps {
  icon: "x" | "arrow-left";
  label: string;
  onPress: () => void;
}

/** Android has no glass, the circle keeps the icon visible on any photo. */
const AndroidButton: React.FC<AndroidButtonProps> = ({
  icon,
  label,
  onPress,
}) => (
  <Pressable
    onPress={onPress}
    hitSlop={6}
    accessibilityRole="button"
    accessibilityLabel={label}
    style={styles.button}
  >
    <Feather name={icon} color={colors.text} size={22} />
  </Pressable>
);

interface PhotoHeaderParams {
  /** Closes the modal. */
  onClose: () => void;
  /** Only when there is a screen to go back to inside the modal. */
  onBack?: () => void;
}

/**
 * Only the buttons, over a photo that reaches the top of the screen. On iOS
 * they are the ones of the system: their glass and icon follow what is under
 * them while the page scrolls.
 */
export const getPhotoHeaderOptions = ({
  onClose,
  onBack,
}: PhotoHeaderParams): NativeStackNavigationOptions => ({
  ...lightStatusBarOptions,
  title: "",
  headerTransparent: true,
  headerBlurEffect: undefined,
  headerTintColor: undefined,
  headerBackButtonDisplayMode: "minimal",
  unstable_headerRightItems: () => [
    {
      type: "button",
      label: "Kapat",
      icon: { type: "sfSymbol", name: "xmark" },
      onPress: onClose,
    },
  ],
  ...(Platform.OS === "android" && {
    headerRight: () => (
      <AndroidButton icon="x" label="Kapat" onPress={onClose} />
    ),
    headerLeft: onBack
      ? () => <AndroidButton icon="arrow-left" label="Geri" onPress={onBack} />
      : undefined,
  }),
});

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
});

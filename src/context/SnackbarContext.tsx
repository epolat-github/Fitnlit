import { AntDesign, Entypo } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { FullWindowOverlay } from "react-native-screens";

import { spacing } from "../theme";

// starts fast and settles softly, without a bounce
const OPENING = { duration: 320, easing: Easing.bezier(0.16, 1, 0.3, 1) };
const CLOSING = { duration: 220, easing: Easing.bezier(0.4, 0, 1, 1) };

type snackbarContextType = {
  showSnackbar: (textInput: string, options?: SnackbarOptions) => void;
};

const SnackbarContext = createContext<snackbarContextType | undefined>(
  undefined,
);

export function useSnackbarContext() {
  const context = useContext(SnackbarContext);
  if (context === undefined) {
    throw new Error(
      "useSnackbarContext must be used within a SnackbarContextProvider",
    );
  }
  return context;
}

type SnackbarContextProviderProps = {
  children: ReactNode;
};

type SnackbarVariants = "default" | "error" | "success" | "info" | "warning";

interface SnackbarOptions {
  variant?: SnackbarVariants;
  duration?: number;
  /** Off when the screen gives its own feedback at the same moment. */
  hasHaptics?: boolean;
}

export const SnackbarContextProvider = ({
  children,
}: SnackbarContextProviderProps) => {
  const [text, setText] = useState<string>("");
  const [isShown, setIsShown] = useState<boolean>(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [variant, setVariant] = useState<SnackbarVariants>("default");

  // 0 is below the screen, 1 is in its place
  const progress = useSharedValue(0);
  const height = useSharedValue(50);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const runHaptics = (variant: SnackbarVariants) => {
    switch (variant) {
      case "error":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case "success":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case "warning":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        break;

      default:
        break;
    }
  };

  const showSnackbar = useCallback(
    (textInput: string, options?: SnackbarOptions) => {
      const {
        duration = 3000,
        variant = "default",
        hasHaptics = true,
      } = options || {};

      // stay visible above an open keyboard
      setKeyboardHeight(Keyboard.metrics()?.height ?? 0);
      setVariant(variant);
      setIsShown(true);
      setText(textInput);

      if (hasHaptics) runHaptics(variant);

      progress.value = withTiming(1, OPENING);

      // the timer of an earlier message must not close this one
      clearTimeout(closeTimer.current);
      // the text and the color stay, they are still visible while it closes
      closeTimer.current = setTimeout(() => {
        setIsShown(false);
        progress.value = withTiming(0, CLOSING);
      }, duration);
    },
    [progress],
  );

  const icon = useMemo(() => {
    switch (variant) {
      case "default":
        return null;
      case "success":
        return <AntDesign name="check-circle" size={18} color="#fff" />;
      case "error":
        return <Entypo name="circle-with-cross" size={18} color="#fff" />;
      case "info":
        return <Entypo name="info-with-circle" size={18} color="#fff" />;
      case "warning":
        return <Entypo name="warning" size={18} color="#fff" />;

      default:
        return null;
    }
  }, [variant]);

  const backgroundColor = useMemo(() => {
    switch (variant) {
      case "default":
        return "#313131";
      case "success":
        return "#44A047";
      case "error":
        return "#D3302F";
      case "info":
        return "#2196F3";
      case "warning":
        return "#FF9800";

      default:
        return "#313131";
    }
  }, [variant]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [
      {
        translateY: interpolate(
          progress.value,
          [0, 1],
          [height.value + 10, -(keyboardHeight || 50)],
        ),
      },
    ],
  }));

  return (
    <SnackbarContext.Provider
      value={{
        showSnackbar,
      }}
    >
      <FullWindowOverlay>
        <Animated.View
          onLayout={({ nativeEvent }) => {
            height.value = nativeEvent.layout.height;
          }}
          accessibilityElementsHidden={!isShown}
          importantForAccessibility={isShown ? "auto" : "no-hide-descendants"}
          style={[
            styles.container,
            {
              backgroundColor,
            },
            animatedStyle,
          ]}
        >
          <View style={styles.iconContainer}>
            {icon}
            <Text style={styles.text}>{text}</Text>
          </View>
        </Animated.View>
      </FullWindowOverlay>
      {children}
    </SnackbarContext.Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
    justifyContent: "center",
    alignItems: "flex-start",
    paddingHorizontal: spacing.large,
    paddingVertical: spacing.medium,
    width: "90%",
    alignSelf: "center",
    minHeight: 50,
    position: "absolute",
    bottom: 0,
    left: "5%",
    right: "5%",
    borderRadius: 10,
  },
  iconContainer: {
    flexDirection: "row",
    gap: spacing.medium,
    alignItems: "center",
  },
  text: {
    textAlign: "left",
    color: "#fff",
    fontWeight: "400",
    flexShrink: 1,
  },
});

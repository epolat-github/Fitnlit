import Constants from "expo-constants";
import { Platform } from "react-native";

const LIVE_API_URL = "https://api.fitnlitt.com/api";

const configuredUrl = process.env.EXPO_PUBLIC_API_URL || LIVE_API_URL;

/**
 * Where localhost is for this device. A phone with Expo Go has to use the
 * network address of the computer, the same one it loads the app from.
 */
const getLocalHost = () => {
  const devServerHost = Constants.expoConfig?.hostUri?.split(":")[0];

  if (devServerHost && !["localhost", "127.0.0.1"].includes(devServerHost)) {
    return devServerHost;
  }

  // Android emulators reach the host machine through 10.0.2.2, not localhost.
  return Platform.OS === "android" ? "10.0.2.2" : "localhost";
};

export const API_URL = configuredUrl.replace(
  "//localhost:",
  `//${getLocalHost()}:`,
);

export const SUPPORT_MAIL = "info@fitnlit.com";

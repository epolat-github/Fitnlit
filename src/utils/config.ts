import { Platform } from "react-native";

const LIVE_API_URL = "https://api.fitnlitt.com/api";

const configuredUrl = process.env.EXPO_PUBLIC_API_URL || LIVE_API_URL;

// Android emulators reach the host machine through 10.0.2.2, not localhost.
export const API_URL =
  Platform.OS === "android"
    ? configuredUrl.replace("//localhost:", "//10.0.2.2:")
    : configuredUrl;

export const SUPPORT_MAIL = "info@fitnlit.com";

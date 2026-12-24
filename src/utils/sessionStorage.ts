import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

export interface Session {
  /** Sent with every request. */
  accessToken: string;
  /** Only used to get a new pair of tokens; each one works once. */
  refreshToken: string;
}

const SESSION_KEY = "session";
const INSTALL_KEY = "hasLaunchedBefore";

// Readable only while the phone is unlocked, and never copied to another phone
// through a backup.
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/**
 * iOS keeps Keychain items after the app is deleted, so a new install would
 * open the previous user's session. AsyncStorage is deleted with the app, which
 * makes a missing marker mean "first launch".
 */
const clearOnFirstLaunch = async () => {
  if (await AsyncStorage.getItem(INSTALL_KEY)) return;

  await SecureStore.deleteItemAsync(SESSION_KEY, OPTIONS);
  // earlier versions kept the token here, unencrypted
  await AsyncStorage.removeItem("token");
  await AsyncStorage.setItem(INSTALL_KEY, "true");
};

export const readStoredSession = async (): Promise<Session | null> => {
  try {
    await clearOnFirstLaunch();

    const value = await SecureStore.getItemAsync(SESSION_KEY, OPTIONS);

    return value ? (JSON.parse(value) as Session) : null;
  } catch {
    // An unreadable item (e.g. a lost Android key) only costs a new login.
    return null;
  }
};

export const writeStoredSession = (session: Session) =>
  SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), OPTIONS);

export const deleteStoredSession = () =>
  SecureStore.deleteItemAsync(SESSION_KEY, OPTIONS);

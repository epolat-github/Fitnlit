import { isRunningInExpoGo } from "expo";
import {
  AndroidImportance,
  cancelScheduledNotificationAsync,
  dismissNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
} from "expo-notifications";
import { AppState, Platform } from "react-native";

/** There is one rest at a time, a new one replaces the old one. */
const REST_ID = "workout-rest";
/** Android never changes the sound of a channel: a new sound needs a new id. */
const CHANNEL_ID = "workout-rest-wave";
/** Built into the app through app.json, Expo Go does not have it. */
const SOUND = isRunningInExpoGo() ? "default" : "rest_over.wav";
/** Waits and vibrates in turns, together with the two beats of the sound. */
const VIBRATION_PATTERN = [500, 90, 50, 60];

// the timer on the screen works without the notification
const ignoreError = (error: unknown) => {
  console.warn("Rest notification error:", error);
};

/** Asks once whether notifications can be shown. */
export const askRestNotificationPermission = async () => {
  try {
    if (Platform.OS === "android") {
      // Android only asks once there is a channel
      await setNotificationChannelAsync(CHANNEL_ID, {
        name: "Dinlenme süresi",
        importance: AndroidImportance.HIGH,
        sound: SOUND,
        vibrationPattern: VIBRATION_PATTERN,
      });
    }

    const { granted, canAskAgain } = await getPermissionsAsync();

    if (!granted && canAskAgain) await requestPermissionsAsync();
  } catch (error) {
    ignoreError(error);
  }
};

/** Also removes it from the notification center when it has been shown. */
const cancelRestNotification = async () => {
  try {
    await cancelScheduledNotificationAsync(REST_ID);
    await dismissNotificationAsync(REST_ID);
  } catch (error) {
    ignoreError(error);
  }
};

/**
 * Tells that the rest is over, for an app that is leaving the screen. The
 * system keeps the time, so it also works while the app is stopped or the phone
 * is locked. It is taken back when the user returns.
 */
export const scheduleRestNotification = async (
  endsAt: number,
  exerciseName: string,
) => {
  if (endsAt <= Date.now()) return;

  // not in the timer: that is gone when the rest ends in the background
  const subscription = AppState.addEventListener("change", (state) => {
    if (state !== "active") return;

    subscription.remove();
    cancelRestNotification();
  });

  try {
    await scheduleNotificationAsync({
      identifier: REST_ID,
      content: {
        title: "Dinlenme süreniz bitti",
        body: `Hadi, sıradaki egzersize geçin: ${exerciseName}`,
        sound: SOUND,
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: endsAt,
        channelId: CHANNEL_ID,
      },
    });
  } catch (error) {
    ignoreError(error);
  }
};

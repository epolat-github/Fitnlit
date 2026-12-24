import { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { isRunningInExpoGo } from "expo";

/**
 * Light status bar for screens with a dark header.
 *
 * Our own iOS builds let each screen control the status bar, so it has to be
 * set through the navigator. Expo Go does not allow that and throws; there,
 * the <StatusBar /> rendered by the screens does the job.
 */
export const lightStatusBarOptions: NativeStackNavigationOptions =
  isRunningInExpoGo() ? {} : { statusBarStyle: "light" };

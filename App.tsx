import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import moment from "moment";
import "moment/locale/tr";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider as ReduxProvider } from "react-redux";

import { SnackbarContextProvider } from "./src/context/SnackbarContext";
import MainNavigationContainer from "./src/navigation";
import { queryClient } from "./src/utils/queryClient";
import { store } from "./src/utils/store";

moment.locale("tr");

SplashScreen.preventAutoHideAsync();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider preload={false}>
        <BottomSheetModalProvider>
          <SnackbarContextProvider>
            <SafeAreaProvider>
              <ReduxProvider store={store}>
                <QueryClientProvider client={queryClient}>
                  <MainNavigationContainer />
                </QueryClientProvider>
              </ReduxProvider>
            </SafeAreaProvider>
          </SnackbarContextProvider>
        </BottomSheetModalProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

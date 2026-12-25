/* eslint-disable @typescript-eslint/ban-types */
import { NavigationContainer } from "@react-navigation/native";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useEffect, useState } from "react";

/**
 * Navigator imports
 */
import AuthNavigator from "./AuthNavigator";
import TabNavigator from "./TabNavigator";
import { useSnackbarContext } from "../context/SnackbarContext";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { useAppSelector } from "../hooks/useAppSelector";
import useNewDayRefresh from "../hooks/useNewDayRefresh";
import { preloadHome } from "../queries/preloadHome";
import {
  resetState,
  restoreProfileAction,
  selectProfile,
  setAccessToken,
} from "../slices/authSlice";
import { SESSION_EXPIRED_MESSAGE } from "../utils/fetch";
import { queryClient } from "../utils/queryClient";
import { subscribeToSession } from "../utils/session";
// import { BASE_WEBSITE_URL } from "../config";
// import type { IRootState } from "../reducers";
// import { Profile } from "../services/authService.types";
// import { MyTheme } from "../theme/navigationTheme";

// const linking: LinkingOptions<{}> = {
//   prefixes: [prefix, BASE_WEBSITE_URL, "actio://"],
//   config,
// };

const MainNavigationContainer = () => {
  const dispatch = useAppDispatch();
  const { showSnackbar } = useSnackbarContext();
  const profile = useAppSelector(selectProfile);
  // Until the stored session is checked, a missing profile does not mean signed out.
  const [isSessionChecked, setIsSessionChecked] = useState(false);

  useNewDayRefresh();

  const [fontsLoaded, error] = useFonts({
    PlayfairDisplayMedium: require("../../assets/fonts/PlayfairDisplay-Medium.ttf"),
    PlayfairDisplaySemiBold: require("../../assets/fonts/PlayfairDisplay-SemiBold.ttf"),
  });

  useEffect(
    () =>
      subscribeToSession({
        onRefreshed: (accessToken) => dispatch(setAccessToken(accessToken)),
        onExpired: () => {
          dispatch(resetState());
          showSnackbar(SESSION_EXPIRED_MESSAGE, {
            variant: "error",
            duration: 5000,
          });
        },
      }),
    [dispatch, showSnackbar],
  );

  // Signed out: the screens are gone, so nothing asks for the old data again.
  useEffect(() => {
    if (!profile) queryClient.clear();
  }, [profile]);

  const initApp = useCallback(async () => {
    // first, wait for the fonts to be loaded
    if (!fontsLoaded) return;

    try {
      const restored = await dispatch(restoreProfileAction()).unwrap();

      if (restored) await preloadHome(restored.token);
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    } finally {
      setIsSessionChecked(true);
    }
  }, [dispatch, fontsLoaded, showSnackbar]);

  useEffect(() => {
    initApp();
  }, [fontsLoaded, initApp]);

  // The splash screen stays until the right first screen has been drawn.
  useEffect(() => {
    if (isSessionChecked) SplashScreen.hideAsync();
  }, [isSessionChecked]);

  if (!isSessionChecked) {
    return null;
  }

  /**
   * Set user for Sentry
   */
  //   useEffect(() => {
  //     if (loggedIn) {
  //       const { EMail } = user as Profile;
  //       Sentry.Native.setUser({
  //         email: EMail,
  //         username: EMail,
  //       });
  //     } else {
  //       Sentry.Native.setUser(null);
  //     }

  //     return () => Sentry.Native.setUser(null);
  //   }, [loggedIn, user]);

  return (
    <NavigationContainer
    //   theme={MyTheme}
    //   linking={linking}
    // fallback={<Text>Loading...</Text>}
    >
      {profile ? <TabNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default MainNavigationContainer;

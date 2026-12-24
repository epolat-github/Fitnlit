/* eslint-disable @typescript-eslint/ban-types */
import { NavigationContainer } from "@react-navigation/native";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import React, { useCallback, useEffect } from "react";

/**
 * Navigator imports
 */
import AuthNavigator from "./AuthNavigator";
import TabNavigator from "./TabNavigator";
import { useSnackbarContext } from "../context/SnackbarContext";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { useAppSelector } from "../hooks/useAppSelector";
import useNewDayRefresh from "../hooks/useNewDayRefresh";
import { selectIsLoading } from "../slices/appStateSlice";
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
  const isLoading = useAppSelector(selectIsLoading);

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
      await dispatch(restoreProfileAction()).unwrap();
    } catch (err: any) {
      showSnackbar(err?.message, { variant: "error" });
    } finally {
      // TODO find better way
      setTimeout(() => {
        SplashScreen.hideAsync();
      }, 0);
    }
  }, [dispatch, fontsLoaded, showSnackbar]);

  useEffect(() => {
    initApp();
  }, [fontsLoaded, initApp]);

  if (!fontsLoaded && isLoading) {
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

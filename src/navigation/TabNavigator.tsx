import {
  createNativeBottomTabNavigator,
  NativeBottomTabIcon,
  NativeBottomTabNavigationProp,
} from "@react-navigation/bottom-tabs/unstable";
import { getFocusedRouteNameFromRoute } from "@react-navigation/native";
import { ImageSourcePropType } from "react-native";

import GoalsStackNavigator from "./GoalsStackNavigator";
import HomeStackNavigator from "./HomeStackNavigator";
import MealsStackNavigator from "./MealsStackNavigator";
import TrackingStackNavigator from "./TrackingStackNavigator";
import WorkoutsStackNavigator from "./WorkoutsStackNavigator";
import { colors } from "../theme";

export type TabNavigatorParamList = {
  HomeStack: undefined;
  WorkoutsStack: undefined;
  MealsStack: undefined;
  TrackingStack: undefined;
  GoalsStack: undefined;
};

export type TabNavigatorNavigationType<T extends keyof TabNavigatorParamList> =
  NativeBottomTabNavigationProp<TabNavigatorParamList, T>;

/**
 * Outlined, and filled on the selected tab. The bar only takes images; they are
 * drawn from the files in assets/images/tabs/svg.
 */
const getIcon =
  (outlined: ImageSourcePropType, filled: ImageSourcePropType) =>
  ({ focused }: { focused: boolean }): NativeBottomTabIcon => ({
    type: "image",
    source: focused ? filled : outlined,
  });

// The tab bar of the system: on iOS 26 it is a glass that floats over the page.
const Tab = createNativeBottomTabNavigator<TabNavigatorParamList>();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="HomeStack"
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        // Android only, 24 by default
        tabBarIconSize: 20,
        tabBarMinimizeBehavior: "none",
        // Otherwise every tab is mounted at the start: all of them load their
        // data, and a hidden one decides the color of the status bar.
        lazy: true,
      }}
    >
      <Tab.Screen
        name="HomeStack"
        component={HomeStackNavigator}
        options={{
          title: "Ana Ekran",
          tabBarIcon: getIcon(
            require("../../assets/images/tabs/home.png"),
            require("../../assets/images/tabs/home-active.png"),
          ),
        }}
      />
      <Tab.Screen
        name="WorkoutsStack"
        component={WorkoutsStackNavigator}
        options={({ route }) => ({
          title: "Antrenman",
          // the bar only shrinks while scrolling through the workouts of a day
          tabBarMinimizeBehavior:
            getFocusedRouteNameFromRoute(route) === "WorkoutDayDetails"
              ? "onScrollDown"
              : "none",
          tabBarIcon: getIcon(
            require("../../assets/images/tabs/workouts.png"),
            require("../../assets/images/tabs/workouts-active.png"),
          ),
        })}
      />
      <Tab.Screen
        name="MealsStack"
        component={MealsStackNavigator}
        options={{
          title: "Beslenme",
          tabBarIcon: getIcon(
            require("../../assets/images/tabs/meals.png"),
            require("../../assets/images/tabs/meals-active.png"),
          ),
        }}
      />
      <Tab.Screen
        name="TrackingStack"
        component={TrackingStackNavigator}
        options={{
          title: "Ölçüler",
          tabBarIcon: getIcon(
            require("../../assets/images/tabs/trackings.png"),
            require("../../assets/images/tabs/trackings-active.png"),
          ),
        }}
      />
      <Tab.Screen
        name="GoalsStack"
        component={GoalsStackNavigator}
        options={{
          title: "Hedefler",
          tabBarIcon: getIcon(
            require("../../assets/images/tabs/goals.png"),
            require("../../assets/images/tabs/goals-active.png"),
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;

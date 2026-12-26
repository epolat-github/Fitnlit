import { RouteProp } from "@react-navigation/native";
import {
  NativeStackNavigationProp,
  createNativeStackNavigator,
} from "@react-navigation/native-stack";
import { Platform } from "react-native";

import { lightStatusBarOptions } from "./statusBarOptions";
import ExerciseDetails from "../screens/WorkoutsScreens/ExerciseDetails";
import ExerciseList from "../screens/WorkoutsScreens/ExerciseList";
import FinishWorkout from "../screens/WorkoutsScreens/FinishWorkout";
import WorkoutDayDetails from "../screens/WorkoutsScreens/WorkoutDayDetails";
import WorkoutHelper from "../screens/WorkoutsScreens/WorkoutHelper";
import Workouts from "../screens/WorkoutsScreens/Workouts";

export type WorkoutsStackParamList = {
  Workouts: undefined;
  WorkoutHelper: {
    /** YYYY-MM-DD, a day of this week. */
    date: string;
  };
  ExerciseDetails: {
    dayName: string;
    /** YYYY-MM-DD, a day of this week. */
    date: string;
    /** Its place in the day, starting from 0. */
    index: number;
  };
  WorkoutDayDetails: {
    dayName: string;
    /** YYYY-MM-DD, a day of this week. */
    date: string;
  };
  /** Asks whether the workout of today is done, over the day or the player. */
  FinishWorkout: {
    /** YYYY-MM-DD, only today can be completed. */
    date: string;
  };
  ExerciseList: undefined;
  ProgramCategories: undefined;
};

export type WorkoutsStackNavigationType<
  T extends keyof WorkoutsStackParamList,
> = NativeStackNavigationProp<WorkoutsStackParamList, T>;

export type WorkoutsStackNavigationRouteProp<
  T extends keyof WorkoutsStackParamList,
> = RouteProp<WorkoutsStackParamList, T>;

const WorkoutsStack = createNativeStackNavigator<WorkoutsStackParamList>();

const WorkoutsStackNavigator = () => {
  return (
    <WorkoutsStack.Navigator
      initialRouteName="Workouts"
      screenOptions={{
        contentStyle: {
          backgroundColor: "#fff",
        },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        headerBackButtonMenuEnabled: false,
      }}
    >
      <WorkoutsStack.Screen
        name="Workouts"
        component={Workouts}
        options={{
          ...lightStatusBarOptions,
          title: "Antrenmanlar",
          headerTransparent: true,
          headerTintColor: "#fff",
        }}
      />
      <WorkoutsStack.Screen
        name="ExerciseDetails"
        component={ExerciseDetails}
        options={{
          ...lightStatusBarOptions,
          // only the back button, over the video
          title: "",
          headerTransparent: true,
          // iOS chooses it for the glass of the button
          headerTintColor: Platform.OS === "android" ? "#fff" : undefined,
        }}
      />
      <WorkoutsStack.Screen
        name="WorkoutDayDetails"
        component={WorkoutDayDetails}
        options={{
          title: "",
          headerBlurEffect: "light",
          headerTransparent: Platform.OS !== "android",
        }}
      />
      <WorkoutsStack.Screen
        name="ExerciseList"
        component={ExerciseList}
        options={{
          ...lightStatusBarOptions,
          presentation: "modal",
          title: "Egzersiz Listesi",
          headerBlurEffect: "light",
          headerTransparent: Platform.OS !== "android",
        }}
      />
      <WorkoutsStack.Screen
        name="WorkoutHelper"
        component={WorkoutHelper}
        options={{
          presentation: "fullScreenModal",
          headerShown: false,
        }}
      />
      <WorkoutsStack.Screen
        name="FinishWorkout"
        component={FinishWorkout}
        options={{
          presentation: "formSheet",
          sheetAllowedDetents: "fitToContents",
          sheetGrabberVisible: true,
          headerShown: false,
        }}
      />
    </WorkoutsStack.Navigator>
  );
};

export default WorkoutsStackNavigator;

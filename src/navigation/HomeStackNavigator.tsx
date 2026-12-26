import { RouteProp } from "@react-navigation/native";
import {
  NativeStackNavigationProp,
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import { goalModalOptions } from "./GoalsStackNavigator";
import PreferencesStackNavigator from "./PreferencesStackNavigator";
import ProgramsStackNavigator from "./ProgramsStackNavigator";
import { lightStatusBarOptions } from "./statusBarOptions";
import HomeHeader from "../components/HomeHeader";
import SleepGoalDetail from "../screens/GoalsScreens/SleepGoalDetail";
import StepGoalDetail from "../screens/GoalsScreens/StepGoalDetail";
import WaterGoalDetail from "../screens/GoalsScreens/WaterGoalDetail";
import Home from "../screens/HomeScreens/Home";
import ProgramSelector from "../screens/HomeScreens/ProgramSelector";

export type HomeStackParamList = {
  Home: undefined;
  PreferencesStack: undefined;
  ProgramsStack: undefined;
  ProgramSelector: undefined;
  WaterGoalDetail: undefined;
  StepGoalDetail: undefined;
  SleepGoalDetail: undefined;
};

export type HomeStackNavigationType<T extends keyof HomeStackParamList> =
  NativeStackNavigationProp<HomeStackParamList, T>;

export type HomeStackNavigationRouteProp<T extends keyof HomeStackParamList> =
  RouteProp<HomeStackParamList, T>;

const HomeStack = createNativeStackNavigator<HomeStackParamList>();

const HomeStackNavigator = () => {
  return (
    <HomeStack.Navigator
      initialRouteName="Home"
      screenOptions={{
        contentStyle: {
          backgroundColor: "#fff",
        },
        headerShadowVisible: false,
        header: (props) => <HomeHeader {...props} />,
      }}
    >
      <HomeStack.Screen name="Home" component={Home} />
      <HomeStack.Screen
        name="PreferencesStack"
        component={PreferencesStackNavigator}
        options={{
          headerShown: false,
          presentation: "fullScreenModal",
        }}
      />
      <HomeStack.Screen
        name="ProgramsStack"
        component={ProgramsStackNavigator}
        options={{
          headerShown: false,
          presentation: "modal",
        }}
      />
      <HomeStack.Screen
        name="ProgramSelector"
        component={ProgramSelector}
        options={{
          headerShown: false,
          presentation: "formSheet",
          sheetAllowedDetents: "fitToContents",
          sheetGrabberVisible: true,
        }}
      />

      <HomeStack.Group
        screenOptions={(props) => ({
          ...goalModalOptions(props),
          // the native header instead of HomeHeader
          header: undefined,
        })}
      >
        <HomeStack.Screen
          name="WaterGoalDetail"
          component={WaterGoalDetail}
          options={{ ...lightStatusBarOptions, title: "Su Hedefi" }}
        />
        <HomeStack.Screen
          name="StepGoalDetail"
          component={StepGoalDetail}
          options={{ ...lightStatusBarOptions, title: "Adım Hedefi" }}
        />
        <HomeStack.Screen
          name="SleepGoalDetail"
          component={SleepGoalDetail}
          options={{ ...lightStatusBarOptions, title: "Uyku Hedefi" }}
        />
      </HomeStack.Group>
    </HomeStack.Navigator>
  );
};

export default HomeStackNavigator;

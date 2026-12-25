import Feather from "@expo/vector-icons/Feather";
import { RouteProp } from "@react-navigation/native";
import {
  NativeStackNavigationOptions,
  NativeStackNavigationProp,
  createNativeStackNavigator,
} from "@react-navigation/native-stack";
import { Platform, Pressable } from "react-native";

import { lightStatusBarOptions } from "./statusBarOptions";
import Goals from "../screens/GoalsScreens/Goals";
import NutritionGoalDetail from "../screens/GoalsScreens/NutritionGoalDetail";
import SleepGoalDetail from "../screens/GoalsScreens/SleepGoalDetail";
import StepGoalDetail from "../screens/GoalsScreens/StepGoalDetail";
import WaterGoalDetail from "../screens/GoalsScreens/WaterGoalDetail";

export type GoalsStackParamList = {
  Goals: undefined;
  WaterGoalDetail: undefined;
  StepGoalDetail: undefined;
  NutritionGoalDetail: undefined;
  SleepGoalDetail: undefined;
};

export type GoalsStackNavigationType<T extends keyof GoalsStackParamList> =
  NativeStackNavigationProp<GoalsStackParamList, T>;

export type GoalsStackNavigationRouteProp<T extends keyof GoalsStackParamList> =
  RouteProp<GoalsStackParamList, T>;

const hasLiquidGlass =
  Platform.OS === "ios" && parseInt(String(Platform.Version), 10) >= 26;

/** The goal details also open from the home screen, in its own stack. */
export const goalModalOptions = ({
  navigation,
}: {
  navigation: { goBack: () => void };
}): NativeStackNavigationOptions => ({
  presentation: "modal",
  headerTransparent: true,
  headerTintColor: "#fff",
  // The system button on iOS: its glass can be tinted, a custom element would
  // sit on white glass, where a white icon can hardly be seen.
  unstable_headerRightItems: () => [
    {
      type: "button",
      label: "Kapat",
      icon: { type: "sfSymbol", name: "xmark" },
      variant: hasLiquidGlass ? "prominent" : "plain",
      tintColor: hasLiquidGlass ? "#7165E3" : "#fff",
      onPress: navigation.goBack,
    },
  ],
  // Android
  headerRight: () => (
    <Pressable onPress={navigation.goBack}>
      <Feather name="x" color="#fff" size={22} />
    </Pressable>
  ),
});

const GoalsStack = createNativeStackNavigator<GoalsStackParamList>();

const GoalsStackNavigator = () => {
  return (
    <GoalsStack.Navigator
      initialRouteName="Goals"
      screenOptions={{
        contentStyle: {
          backgroundColor: "#fff",
        },
        headerShadowVisible: false,
      }}
    >
      <GoalsStack.Screen
        name="Goals"
        component={Goals}
        options={{
          title: "Hedefler",
        }}
      />

      <GoalsStack.Group screenOptions={goalModalOptions}>
        <GoalsStack.Screen
          name="WaterGoalDetail"
          component={WaterGoalDetail}
          options={{
            ...lightStatusBarOptions,
            title: "Su Hedefi",
          }}
        />
        <GoalsStack.Screen
          name="StepGoalDetail"
          component={StepGoalDetail}
          options={{
            ...lightStatusBarOptions,
            title: "Adım Hedefi",
          }}
        />
        <GoalsStack.Screen
          name="NutritionGoalDetail"
          component={NutritionGoalDetail}
          options={{
            ...lightStatusBarOptions,
            title: "Beslenme Hedefi",
          }}
        />
        <GoalsStack.Screen
          name="SleepGoalDetail"
          component={SleepGoalDetail}
          options={{
            ...lightStatusBarOptions,
            title: "Uyku Hedefi",
          }}
        />
      </GoalsStack.Group>
    </GoalsStack.Navigator>
  );
};

export default GoalsStackNavigator;

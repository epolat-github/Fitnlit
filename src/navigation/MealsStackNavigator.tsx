import { RouteProp } from "@react-navigation/native";
import {
  NativeStackNavigationProp,
  createNativeStackNavigator,
} from "@react-navigation/native-stack";
import { Platform } from "react-native";

import RecipesStackNavigator from "./RecipesStackNavigator";
import { lightStatusBarOptions } from "./statusBarOptions";
import RecipesButton from "../components/RecipesButton";
import MealDetails from "../screens/MealsScreens/MealDetails";
import Meals from "../screens/MealsScreens/Meals";
import { MealPreview } from "../types/meals.type";

export type MealsStackParamList = {
  Meals: undefined;
  MealList: undefined;
  MealDetails: {
    mealId: number;
    /** Shown until the meal has been loaded. */
    preview?: MealPreview;
  };
  RecipesStackNavigator: undefined;
};

export type MealsStackNavigationType<T extends keyof MealsStackParamList> =
  NativeStackNavigationProp<MealsStackParamList, T>;

export type MealsStackNavigationRouteProp<T extends keyof MealsStackParamList> =
  RouteProp<MealsStackParamList, T>;

const MealsStack = createNativeStackNavigator<MealsStackParamList>();

const MealsStackNavigator = () => {
  return (
    <MealsStack.Navigator
      initialRouteName="Meals"
      screenOptions={{
        contentStyle: {
          backgroundColor: "#fff",
        },
        headerShadowVisible: false,
      }}
    >
      <MealsStack.Screen
        name="Meals"
        component={Meals}
        options={({ navigation }) => ({
          ...lightStatusBarOptions,
          title: "Beslenme",
          headerTransparent: true,
          headerTintColor: "#fff",
          // iOS 26 puts a glass circle behind header buttons, ours has its own
          headerRightBackgroundVisible: false,
          headerRight: () => (
            <RecipesButton
              onPress={() => navigation.navigate("RecipesStackNavigator")}
            />
          ),
        })}
      />
      <MealsStack.Screen
        name="RecipesStackNavigator"
        component={RecipesStackNavigator}
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
      <MealsStack.Screen
        name="MealDetails"
        component={MealDetails}
        options={{
          ...lightStatusBarOptions,
          presentation: "modal",
          title: "Yemek Detayı",
          headerBackButtonDisplayMode: "minimal",
          headerBlurEffect: "light",
          headerTransparent: Platform.OS !== "android",
          headerShown: false,
        }}
      />
    </MealsStack.Navigator>
  );
};

export default MealsStackNavigator;

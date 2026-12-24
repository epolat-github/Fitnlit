import Feather from "@expo/vector-icons/Feather";
import { RouteProp } from "@react-navigation/native";
import {
  NativeStackNavigationProp,
  createNativeStackNavigator,
} from "@react-navigation/native-stack";
import { Platform, Pressable } from "react-native";

import { lightStatusBarOptions } from "./statusBarOptions";
import EntryDetails from "../screens/TrackingScreens/EntryDetails";
import Trackings from "../screens/TrackingScreens/Trackings";
import UpdateMeasurements from "../screens/TrackingScreens/UpdateMeasurements";
import { colors } from "../theme";

export type TrackingStackParamList = {
  Trackings: undefined;
  EntryDetails: {
    entryDate: string;
  };
  UpdateMeasurements: undefined;
};

export type TrackingStackNavigationType<
  T extends keyof TrackingStackParamList,
> = NativeStackNavigationProp<TrackingStackParamList, T>;

export type TrackingStackNavigationRouteProp<
  T extends keyof TrackingStackParamList,
> = RouteProp<TrackingStackParamList, T>;

const TrackingStack = createNativeStackNavigator<TrackingStackParamList>();

const TrackingStackNavigator = () => {
  return (
    <TrackingStack.Navigator
      initialRouteName="Trackings"
      screenOptions={{
        contentStyle: {
          backgroundColor: "#fff",
        },
        headerShadowVisible: false,
        headerBlurEffect: "light",
        headerTransparent: Platform.OS !== "android",
        headerBackButtonDisplayMode: "minimal",
        headerBackButtonMenuEnabled: false,
      }}
    >
      <TrackingStack.Screen
        name="Trackings"
        component={Trackings}
        options={{
          ...lightStatusBarOptions,
          title: "Ölçüler",
          headerStyle: {
            backgroundColor: colors.secondary,
          },
          headerTintColor: "#fff",
        }}
      />
      <TrackingStack.Screen
        name="UpdateMeasurements"
        component={UpdateMeasurements}
        options={({ navigation }) => ({
          title: "Ölçülerimi Güncelle",
          presentation: "modal",
          headerRight: () => (
            <Pressable onPress={navigation.goBack}>
              <Feather name="x" color="#000" size={22} />
            </Pressable>
          ),
        })}
      />
      <TrackingStack.Screen
        name="EntryDetails"
        component={EntryDetails}
        options={{
          title: "",
          headerTransparent: false,
        }}
      />
    </TrackingStack.Navigator>
  );
};

export default TrackingStackNavigator;

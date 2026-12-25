import Feather from "@expo/vector-icons/Feather";
import { RouteProp } from "@react-navigation/native";
import {
  NativeStackNavigationProp,
  createNativeStackNavigator,
} from "@react-navigation/native-stack";
import { Platform, Pressable } from "react-native";

import AddMeasurement from "../screens/TrackingScreens/AddMeasurement";
import Entries from "../screens/TrackingScreens/Entries";
import EntryDetails from "../screens/TrackingScreens/EntryDetails";
import MeasurementHistory from "../screens/TrackingScreens/MeasurementHistory";
import Trackings from "../screens/TrackingScreens/Trackings";
import UpdateMeasurements from "../screens/TrackingScreens/UpdateMeasurements";
import { MeasurementKey } from "../types/trackings.type";

export type TrackingStackParamList = {
  Trackings: undefined;
  MeasurementHistory: {
    measurement: MeasurementKey;
  };
  AddMeasurement: {
    measurement: MeasurementKey;
  };
  Entries: undefined;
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
          title: "Ölçüler",
          // the page is pulled down to refresh, it must start below the header
          headerTransparent: false,
          headerStyle: {
            backgroundColor: "#fff",
          },
          headerTintColor: "#000",
        }}
      />
      <TrackingStack.Screen
        name="MeasurementHistory"
        component={MeasurementHistory}
        options={{ title: "Ölçü Geçmişi", headerTransparent: false }}
      />
      <TrackingStack.Screen
        name="AddMeasurement"
        component={AddMeasurement}
        options={{
          presentation: "formSheet",
          sheetAllowedDetents: "fitToContents",
          sheetGrabberVisible: true,
          headerShown: false,
        }}
      />
      <TrackingStack.Screen
        name="Entries"
        component={Entries}
        options={{ title: "Kayıtlarım", headerTransparent: false }}
      />
      <TrackingStack.Screen
        name="UpdateMeasurements"
        component={UpdateMeasurements}
        options={({ navigation }) => ({
          title: "Ölçülerimi Güncelle",
          presentation: "modal",
          headerTransparent: false,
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

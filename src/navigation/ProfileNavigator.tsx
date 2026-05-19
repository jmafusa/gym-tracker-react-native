import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ProfileScreen from "../screens/ProfileScreen";
import ProfileEditScreen from "../screens/ProfileEditScreen";
import BodyChartsScreen from "../screens/BodyChartsScreen";
import BodyHistoryScreen from "../screens/BodyHistoryScreen";
import BodyNewMeasurementScreen from "../screens/BodyNewMeasurementScreen";

export type ProfileStackParamList = {
  ProfileHome: { fabHidden?: boolean } | undefined;
  ProfileEdit: { fabHidden?: boolean } | undefined;
  BodyCharts: { fabHidden?: boolean } | undefined;
  BodyHistory: { fabHidden?: boolean } | undefined;
  BodyNewMeasurement: { fabHidden?: boolean } | undefined;
};

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export default function ProfileNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileHome" component={ProfileScreen} />
      <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
      <Stack.Screen name="BodyCharts" component={BodyChartsScreen} />
      <Stack.Screen name="BodyHistory" component={BodyHistoryScreen} />
      <Stack.Screen
        name="BodyNewMeasurement"
        component={BodyNewMeasurementScreen}
        options={{ presentation: "modal" }}
      />
    </Stack.Navigator>
  );
}

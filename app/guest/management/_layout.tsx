import { Text, TouchableOpacity } from "react-native";
import { MapPin, Truck, Flag, Calendar, PlusSquare, Heart, Package, Pill } from "lucide-react-native";
import { Stack } from "expo-router";


export default function ManagementLayout() {

  return (
    <Stack
        screenOptions={{
          headerShown: false,
          headerStyle: {
            backgroundColor: "#007BFF",
          },
          headerTintColor: "#ffffff",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }}
    >
      <Stack.Screen
        name="management-index"
        options={{
          title: "Management Selection",
        }}
      />
      <Stack.Screen
        name="schedule_management"
        options={{
          title: "Schedule Management",
        }}
      />
      <Stack.Screen
        name="medication_management"
        options={{
          title: "Medication Management",
        }}
      />
    </Stack>
  );
}

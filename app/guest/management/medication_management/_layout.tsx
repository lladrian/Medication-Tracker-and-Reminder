import { Text, TouchableOpacity } from "react-native";
import { MapPin, Truck, Flag, Calendar, PlusSquare, Heart, Package, Pill } from "lucide-react-native";
import { Stack } from "expo-router";


export default function MedicationManagementLayout() {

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
        name="management-manage"
        options={{
          title: "Management",
        }}
      />
    </Stack>
  );
}

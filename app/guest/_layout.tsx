import { Tabs, router } from "expo-router";
import { Text, TouchableOpacity } from "react-native";
import { MapPin, Truck, Flag, Calendar, PlusSquare, Heart, Package, Pill } from "lucide-react-native";

export default function GuestLayout() {


  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#007BFF",
        tabBarInactiveTintColor: "#999999",
        headerStyle: { backgroundColor: "#007BFF" },
        headerTintColor: "#ffffff",
        headerTitleStyle: { fontWeight: "bold" },
      }}
    >
      <Tabs.Screen
        name="guest-index"
        options={{
          title: "Medications",
          tabBarLabel: "Meds",
          tabBarIcon: ({ color, size }) => <Pill color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="guest-logs"
        options={{
          title: "Medication Logs",
          tabBarLabel: "Logs",
          tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="management"
        options={{
          title: "Managements",
          tabBarLabel: "Managements",
          tabBarIcon: ({ color, size }) => <PlusSquare color={color} size={size} />,
          href: "/guest/management/management-index",
        }}
      />
    </Tabs>
  );
}

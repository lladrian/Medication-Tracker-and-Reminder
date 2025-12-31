import "react-native-reanimated";
import "../global.css";

import { Stack } from "expo-router";
import { useEffect } from "react";
import { initDB } from "../db/init";

export default function RootLayout() {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}

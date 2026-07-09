// app/_layout.tsx — Root layout with settings loader
import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSettings } from "../src/store";
import { View, ActivityIndicator } from "react-native";
import { C } from "../src/components/theme";

export default function RootLayout() {
  const { isLoading, loadSettings } = useSettings();

  useEffect(() => { loadSettings(); }, []);

  if (isLoading) {
    return (
      <View style={{ flex:1, backgroundColor:C.bg, justifyContent:"center", alignItems:"center" }}>
        <ActivityIndicator color={C.gold} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={C.bg} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="printer" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </SafeAreaProvider>
  );
}

import React, { useEffect } from "react";
import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { AuthProvider, useAuth } from "../src/features/auth/AuthContext";
import { initDB } from "../src/db/database";
import { Redirect } from "expo-router";

function RootInner() {
  const { loading, isAuth } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // ✅ главный фикс: если НЕ авторизован — всегда на логин
  if (!isAuth) {
    return <Redirect href="/(auth)/login" />;
  }

  // ✅ если авторизован — в табы
  return <Redirect href="/(tabs)" />;
}

export default function RootLayout() {
  useEffect(() => {
    initDB();
  }, []);

  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Группы роутов существуют как папки */}
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="transaction/[id]" options={{ title: "Детали операции" }} />
      </Stack>

      {/* редирект-логика отдельно */}
      <RootInner />
    </AuthProvider>
  );
}

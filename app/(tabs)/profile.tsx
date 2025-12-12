import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../src/features/auth/AuthContext";
import { PrimaryButton } from "../../src/shared/ui/PrimaryButton";

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.container}>
        <Text style={styles.title}>Профиль</Text>

        <Text style={styles.text}>
          Вы вошли как:
        </Text>

        <Text style={styles.email}>
          {user?.email}
        </Text>

        <PrimaryButton
          title="Выйти из аккаунта"
          onPress={logout}
        />

        <Text style={styles.hint}>
          После выхода приложение вернёт вас на экран входа.
        </Text>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#EEF2FF",
  },
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1E3A8A",
    marginBottom: 16,
  },
  text: {
    fontSize: 14,
    color: "#374151",
  },
  email: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 20,
    color: "#111827",
  },
  hint: {
    marginTop: 12,
    fontSize: 13,
    color: "#6B7280",
  },
});


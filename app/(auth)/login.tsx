import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { FormInput } from "../../src/shared/ui/FormInput";
import { PrimaryButton } from "../../src/shared/ui/PrimaryButton";
import { useAuth } from "../../src/features/auth/AuthContext";

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = useCallback(async () => {
    setError("");

    const e = email.trim().toLowerCase();
    const p = password;

    if (!e.includes("@")) {
      setError("Введите корректный email");
      return;
    }
    if (p.length < 6) {
      setError("Пароль должен быть минимум 6 символов");
      return;
    }

    try {
      await login(e, p);
      router.replace("/(tabs)");
    } catch (err: any) {
      setError("Неверный email или пароль");
    }
  }, [email, password, login, router]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Вход</Text>

      <FormInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="example@mail.com"
        keyboardType="email-address"
      />

      <FormInput
        label="Пароль"
        value={password}
        onChangeText={setPassword}
        placeholder="Минимум 6 символов"
        secureTextEntry
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <PrimaryButton title="Войти" onPress={handleLogin} />

      <Text style={styles.link} onPress={() => router.push("/(auth)/register")}>
        Нет аккаунта? Зарегистрироваться
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#EEF2FF", justifyContent: "center" },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 24, color: "#111827" },
  error: { marginTop: 10, color: "#DC2626", fontSize: 14 },
  link: { marginTop: 14, color: "#2563EB", textAlign: "center", fontSize: 14 },
});

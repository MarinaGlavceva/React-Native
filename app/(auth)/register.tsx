import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { FormInput } from "../../src/shared/ui/FormInput";
import { PrimaryButton } from "../../src/shared/ui/PrimaryButton";
import { useAuth } from "../../src/features/auth/AuthContext";

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = useCallback(async () => {
    setError("");
    setSuccess("");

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
    if (p !== password2) {
      setError("Пароли не совпадают");
      return;
    }

    try {
      await register(e, p);
      setSuccess("Регистрация успешна. Теперь войдите.");
      // ✅ важно: не логиним автоматически
      setTimeout(() => router.replace("/(auth)/login"), 400);
    } catch (err: any) {
      if (err?.message === "USER_EXISTS") setError("Такой email уже зарегистрирован");
      else setError("Ошибка регистрации");
    }
  }, [email, password, password2, register, router]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Регистрация</Text>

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

      <FormInput
        label="Повтор пароля"
        value={password2}
        onChangeText={setPassword2}
        placeholder="Повторите пароль"
        secureTextEntry
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {success ? <Text style={styles.success}>{success}</Text> : null}

      <PrimaryButton title="Зарегистрироваться" onPress={handleRegister} />

      <Text style={styles.link} onPress={() => router.replace("/(auth)/login")}>
        Уже есть аккаунт? Войти
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#EEF2FF", justifyContent: "center" },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 24, color: "#111827" },
  error: { marginTop: 10, color: "#DC2626", fontSize: 14 },
  success: { marginTop: 10, color: "#16A34A", fontSize: 14 },
  link: { marginTop: 14, color: "#2563EB", textAlign: "center", fontSize: 14 },
});

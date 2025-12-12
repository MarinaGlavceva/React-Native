import React, { useCallback, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { useTransactions } from "../../src/entities/transaction/useTransactions";
import { FormInput } from "../../src/shared/ui/FormInput";
import { PrimaryButton } from "../../src/shared/ui/PrimaryButton";

type Errors = {
  amount?: string;
  category?: string;
};

export default function AddOperationScreen() {
  const router = useRouter();
  const { addTransaction } = useTransactions();

  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  const validate = useCallback(() => {
    const newErrors: Errors = {};

    if (!amount.trim()) newErrors.amount = "Сумма обязательна";
    else if (isNaN(Number(amount))) newErrors.amount = "Введите число";

    if (!category.trim()) newErrors.category = "Категория обязательна";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [amount, category]);

  const handleSave = useCallback(() => {
    if (!validate()) return;

    addTransaction(type, amount, category.trim(), description.trim() || undefined);
    Keyboard.dismiss();
    router.back();
  }, [validate, addTransaction, type, amount, category, description, router]);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={styles.container}>
          <Text style={styles.title}>➕ Новая операция</Text>
          <Text style={styles.subtitle}>Заполните поля и сохраните запись.</Text>

          <View style={styles.card}>
            <View style={styles.typeSwitch}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  type === "expense" && styles.typeExpenseActive,
                ]}
                onPress={() => setType("expense")}
              >
                <Text style={[styles.typeText, type === "expense" && styles.typeTextActive]}>
                  Расход
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.typeButton,
                  type === "income" && styles.typeIncomeActive,
                ]}
                onPress={() => setType("income")}
              >
                <Text style={[styles.typeText, type === "income" && styles.typeTextActive]}>
                  Доход
                </Text>
              </TouchableOpacity>
            </View>

            <FormInput
              label="Сумма"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="Например, 1500"
              error={errors.amount}
            />

            <FormInput
              label="Категория"
              value={category}
              onChangeText={setCategory}
              placeholder="Еда, Зарплата, Аренда..."
              error={errors.category}
            />

            <FormInput
              label="Описание (необязательно)"
              value={description}
              onChangeText={setDescription}
              placeholder="Комментарий"
            />

            <PrimaryButton title="💾 Сохранить" onPress={handleSave} />
            <View style={{ height: 10 }} />
            <PrimaryButton title="Назад" onPress={() => router.back()} />
          </View>
        </View>
      </TouchableWithoutFeedback>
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
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#111827",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#6B7280",
  },
  card: {
    marginTop: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  typeSwitch: {
    flexDirection: "row",
    backgroundColor: "#E5E7EB",
    borderRadius: 14,
    padding: 3,
    marginBottom: 12,
  },
  typeButton: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  typeExpenseActive: {
    backgroundColor: "#FEE2E2",
  },
  typeIncomeActive: {
    backgroundColor: "#DCFCE7",
  },
  typeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4B5563",
  },
  typeTextActive: {
    color: "#111827",
  },
});

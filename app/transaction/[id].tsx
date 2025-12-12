import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";

import { useTransactions } from "../../src/entities/transaction/useTransactions";
import { FormInput } from "../../src/shared/ui/FormInput";
import { PrimaryButton } from "../../src/shared/ui/PrimaryButton";

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { transactions, updateTransaction, deleteTransaction } =
    useTransactions();

  // ❗ ВСЕ useState — СРАЗУ
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const transaction = transactions.find((t) => t.id === id);

  // ❗ Заполняем поля, когда transaction появился
  useEffect(() => {
    if (transaction) {
      setAmount(String(transaction.amount));
      setCategory(transaction.category);
      setDescription(transaction.description ?? "");
    }
  }, [transaction]);

  // ❗ Условный return — ТОЛЬКО ПОСЛЕ ХУКОВ
  if (!transaction) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.notFound}>Операция не найдена</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleSave = () => {
    updateTransaction(transaction.id, {
      amount: Number(amount),
      category: category.trim(),
      description: description.trim(),
    });
    router.back();
  };

  const handleDelete = () => {
    deleteTransaction(transaction.id);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            <Text style={styles.title}>Редактирование операции</Text>

            <FormInput
              label="Сумма"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />

            <FormInput
              label="Категория"
              value={category}
              onChangeText={setCategory}
            />

            <FormInput
              label="Описание"
              value={description}
              onChangeText={setDescription}
            />

            <PrimaryButton
              title="💾 Сохранить изменения"
              onPress={handleSave}
            />

            <PrimaryButton
              title="🗑 Удалить операцию"
              onPress={handleDelete}
            />
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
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
    paddingTop: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E3A8A",
    marginBottom: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  notFound: {
    fontSize: 16,
    color: "#6B7280",
  },
});

import React, { useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Transaction } from "./useTransactions";


interface Props {
  item: Transaction;
  onPress?: (item: Transaction) => void;
}

export default function TransactionCard({ item, onPress }: Props) {
  const isIncome = item.type === "income";

const handlePress = useCallback(() => {
  if (onPress) {
  onPress(item);
  }
}, [onPress, item]);


  return (
    <TouchableOpacity style={styles.container} onPress={handlePress}>
      <View style={styles.iconContainer}>
        <Ionicons
          name={isIncome ? "arrow-up-circle" : "arrow-down-circle"}
          size={28}
          color={isIncome ? "#16A34A" : "#DC2626"}
        />
      </View>

      <View style={styles.main}>
        <Text style={styles.category}>{item.category}</Text>
        {item.description ? (
          <Text style={styles.description}>{item.description}</Text>
        ) : null}
      </View>

      <View style={styles.amountContainer}>
        <Text style={[styles.amount, isIncome ? styles.income : styles.expense]}>
          {isIncome ? "+" : "-"} {item.amount.toFixed(2)} ₽
        </Text>
        <Text style={styles.date}>
          {new Date(item.createdAt).toLocaleDateString("ru-RU")}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
    elevation: 1,
  },
  iconContainer: {
    marginRight: 12,
  },
  main: {
    flex: 1,
  },
  category: {
    fontSize: 16,
    fontWeight: "600",
  },
  description: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  amountContainer: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 15,
    fontWeight: "700",
  },
  income: {
    color: "#16A34A",
  },
  expense: {
    color: "#DC2626",
  },
  date: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 2,
  },
});

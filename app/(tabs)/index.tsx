import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";


import { useTransactions } from "../../src/entities/transaction/useTransactions";
import TransactionCard from "../../src/entities/transaction/TransactionCard";
import { FormInput } from "../../src/shared/ui/FormInput";
import { PrimaryButton } from "../../src/shared/ui/PrimaryButton";
import { useRouter, useFocusEffect } from "expo-router";


type DateFilter = "all" | "today" | "month";

export default function TransactionsScreen() {
  const {
    transactions,
    loading,
    totalIncome,
    totalExpense,
    balance,
    loadTransactions,
  } = useTransactions();

  const router = useRouter();

useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [loadTransactions])
  );
  // 2 категории: доходы/расходы
  const [activeType, setActiveType] = useState<"income" | "expense">("expense");

  // фильтры
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  // примененный фильтр (чтобы была кнопка "Применить", а не сразу)
  const [applied, setApplied] = useState({
  dateFilter: "all" as DateFilter,
  minAmount: "",
  maxAmount: "",
});

useCallback(() => {
    setApplied((prev) => ({ ...prev, activeType }));
  }, [activeType]);
  
  const applyFilter = useCallback(() => {
    Keyboard.dismiss();
    setApplied({
      dateFilter,
      minAmount,
      maxAmount,
    });
  }, [dateFilter, minAmount, maxAmount, activeType]);

  const filtered = useMemo(() => {
  const now = new Date();

  return transactions
    // 🔥 ВОТ ГЛАВНОЕ ИСПРАВЛЕНИЕ
    .filter((t) => t.type === activeType)
    .filter((t) => {
      if (applied.minAmount && t.amount < Number(applied.minAmount)) return false;
      if (applied.maxAmount && t.amount > Number(applied.maxAmount)) return false;
      return true;
    })
    .filter((t) => {
      const d = new Date(t.createdAt);

      if (applied.dateFilter === "today") {
        return d.toDateString() === now.toDateString();
      }

      if (applied.dateFilter === "month") {
        return (
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      }

      return true;
    });
}, [transactions, activeType, applied]);


  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={styles.container}>
          {/* Баланс */}
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Текущий баланс</Text>
            <Text style={styles.balance}>{balance.toFixed(2)} ₽</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.income}>🟢 Доходы: {totalIncome.toFixed(2)} ₽</Text>
              <Text style={styles.expense}>🔴 Расходы: {totalExpense.toFixed(2)} ₽</Text>
            </View>
          </View>

          {/* Переключатель расходов/доходов */}
          <View style={styles.typeSwitch}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                activeType === "expense" && styles.typeExpenseActive,
              ]}
              onPress={() => setActiveType("expense")}
            >
              <Text style={[styles.typeText, activeType === "expense" && styles.typeTextActive]}>
                Расходы
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeButton,
                activeType === "income" && styles.typeIncomeActive,
              ]}
              onPress={() => setActiveType("income")}
            >
              <Text style={[styles.typeText, activeType === "income" && styles.typeTextActive]}>
                Доходы
              </Text>
            </TouchableOpacity>
          </View>

          {/* Фильтры */}
          <View style={styles.filterCard}>
            <View style={styles.filterRow}>
              <View style={{ flex: 1 }}>
                <FormInput
                  label="Сумма от"
                  value={minAmount}
                  onChangeText={setMinAmount}
                  keyboardType="numeric"
                  placeholder="0"
                />
              </View>
              <View style={{ width: 10 }} />
              <View style={{ flex: 1 }}>
                <FormInput
                  label="Сумма до"
                  value={maxAmount}
                  onChangeText={setMaxAmount}
                  keyboardType="numeric"
                  placeholder="10000"
                />
              </View>
            </View>

            <View style={styles.pillsRow}>
              <Pill
                text="Все"
                active={dateFilter === "all"}
                onPress={() => setDateFilter("all")}
              />
              <Pill
                text="Сегодня"
                active={dateFilter === "today"}
                onPress={() => setDateFilter("today")}
              />
              <Pill
                text="Месяц"
                active={dateFilter === "month"}
                onPress={() => setDateFilter("month")}
              />
            </View>

            <PrimaryButton title="🔎 Применить фильтр" onPress={applyFilter} />
          </View>

          {/* Список */}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            style={{ marginTop: 12 }}
            contentContainerStyle={{ paddingBottom: 140 }}
            refreshing={loading}
            onRefresh={() => {}}
            renderItem={({ item }) => (
              <TransactionCard
                item={item}
                onPress={() => router.push(`/transaction/${item.id}`)}
              />
            )}
            ListEmptyComponent={
              !loading ? (
                <Text style={styles.empty}>Пока нет операций по фильтру.</Text>
              ) : null
            }
            showsVerticalScrollIndicator={false}
          />

          {/* FAB кнопка добавления */}
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.fab}
            onPress={() => router.push("/(tabs)/add")}
          >
            <Text style={styles.fabText}>＋</Text>
          </TouchableOpacity>
        </View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

function Pill({
  text,
  active,
  onPress,
}: {
  text: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.pill, active && styles.pillActive]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  /* ===== Safe Area ===== */
  safe: {
    flex: 1,
    backgroundColor: "#EEF2FF",
  },

  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 80,
  },

  /* ===== Баланс ===== */
  summaryCard: {
    backgroundColor: "#2563EB",
    borderRadius: 20,
    padding: 18,
    marginTop: 12,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },

  summaryTitle: {
    color: "#DBEAFE",
    fontSize: 14,
    marginBottom: 4,
  },

  balance: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  income: {
    color: "#86EFAC",
    fontWeight: "600",
  },

  expense: {
    color: "#FCA5A5",
    fontWeight: "600",
  },

  /* ===== Переключатель доход/расход ===== */
  typeSwitch: {
    flexDirection: "row",
    backgroundColor: "#E5E7EB",
    borderRadius: 14,
    padding: 4,
    marginTop: 14,
  },

  typeButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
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
  fontWeight: "500",
  color: "#374151",
},

typeTextActive: {
  fontWeight: "700",
  color: "#1D4ED8",
},


  /* ===== Фильтры ===== */
  filterCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    marginTop: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },

  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  pillsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },

  pill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    marginHorizontal: 4,
  },

  pillActive: {
    backgroundColor: "#DBEAFE",
  },

  pillText: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },

  pillTextActive: {
    color: "#1D4ED8",
    fontWeight: "700",
  },

  /* ===== Список ===== */
  empty: {
    textAlign: "center",
    marginTop: 30,
    color: "#6B7280",
    fontSize: 14,
  },

  /* ===== FAB ===== */
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },

  fabText: {
    color: "#FFFFFF",
    fontSize: 32,
    lineHeight: 34,
    fontWeight: "700",
  },
});

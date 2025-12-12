import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";

import { useTransactions } from "../../src/entities/transaction/useTransactions";

export default function ExploreScreen() {
  const { transactions, totalIncome, totalExpense, balance } =
    useTransactions();

  /* ====== ДАННЫЕ ====== */
  const operationsCount = transactions.length || 1;

  const avgIncome = totalIncome / operationsCount;
  const avgExpense = totalExpense / operationsCount;
  const savings = totalIncome - totalExpense;

  /* ====== ДИАГРАММА ====== */
  const radius = 70;
  const strokeWidth = 18;
  const size = 180;
  const center = size / 2;

  const total = totalIncome + totalExpense || 1;
  const incomePercent = totalIncome / total;
  const expensePercent = totalExpense / total;

  const incomeStroke = 2 * Math.PI * radius * incomePercent;
  const expenseStroke = 2 * Math.PI * radius * expensePercent;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* ===== Заголовок ===== */}
        <Text style={styles.title}>📊 Статистика</Text>

        {/* ===== Диаграмма ===== */}
        <View style={styles.chartContainer}>
          <Svg width={size} height={size}>
            {/* Расходы */}
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke="#EF4444"
              strokeWidth={strokeWidth}
              strokeDasharray={`${expenseStroke} 1000`}
              fill="none"
              rotation="-90"
              origin={`${center}, ${center}`}
            />

            {/* Доходы */}
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke="#22C55E"
              strokeWidth={strokeWidth}
              strokeDasharray={`${incomeStroke} 1000`}
              fill="none"
              rotation={-90 + expensePercent * 360}
              origin={`${center}, ${center}`}
            />
          </Svg>

          <View style={styles.chartCenter}>
            <Text style={styles.balanceLabel}>Баланс</Text>
            <Text style={styles.balanceValue}>
              {balance.toFixed(0)} ₽
            </Text>
          </View>
        </View>

        {/* ===== Легенда ===== */}
        <View style={styles.legend}>
          <Text style={styles.income}>🟢 Доходы: {totalIncome.toFixed(0)} ₽</Text>
          <Text style={styles.expense}>
            🔴 Расходы: {totalExpense.toFixed(0)} ₽
          </Text>
        </View>

        {/* ===== КРАТКИЕ ИТОГИ ===== */}
        <View style={styles.cardsRow}>
          <StatCard
            title="Средний доход"
            value={`${avgIncome.toFixed(0)} ₽`}
            color="#22C55E"
          />
          <StatCard
            title="Средний расход"
            value={`${avgExpense.toFixed(0)} ₽`}
            color="#EF4444"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

/* ===== КОМПОНЕНТ КАРТОЧКИ ===== */
function StatCard({
  title,
  value,
  color,
  wide,
}: {
  title: string;
  value: string;
  color: string;
  wide?: boolean;
}) {
  return (
    <View style={[styles.card, wide && styles.cardWide]}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={[styles.cardValue, { color }]}>{value}</Text>
    </View>
  );
}

/* ===== СТИЛИ ===== */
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
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 16,
    color: "#111827",
  },

  /* Диаграмма */
  chartContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  chartCenter: {
    position: "absolute",
    alignItems: "center",
  },
  balanceLabel: {
    fontSize: 12,
    color: "#6B7280",
  },
  balanceValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },

  legend: {
    alignItems: "center",
    marginBottom: 16,
  },
  income: {
    color: "#22C55E",
    fontSize: 15,
    marginBottom: 4,
  },
  expense: {
    color: "#EF4444",
    fontSize: 15,
  },

  /* Карточки */
  cardsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardWide: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 6,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: "700",
  },
});

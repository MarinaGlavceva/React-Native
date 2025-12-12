
import { useState, useEffect, useCallback } from "react";
import { db } from "../../db/database";
import { randomUUID } from "expo-crypto";

// Тип транзакции
export interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description?: string;
  createdAt: string;
}


export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // 📌 1. Загружаем все записи из SQLite
  const loadTransactions = useCallback(() => {
    try {
      setLoading(true);

      const rows = db.getAllSync<Transaction>(
        "SELECT * FROM transactions ORDER BY datetime(createdAt) DESC"
      );

      setTransactions(rows);
    } catch (e) {
      console.error("Ошибка загрузки:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  // 📌 2. Добавление транзакции
  const addTransaction = useCallback(
    (type: "income" | "expense", amount: string, category: string, description?: string) => {
      const id = randomUUID();
      const createdAt = new Date().toISOString();

      db.runSync(
        `INSERT INTO transactions (id, type, amount, category, description, createdAt)
         VALUES (?, ?, ?, ?, ?, ?)`,
        id,
        type,
        Number(amount),
        category,
        description || null,
        createdAt
      );

      loadTransactions();
    },
    [loadTransactions]
  );

  // 📌 3. Удаление по ID
  const deleteTransaction = useCallback(
    (id: string) => {
      db.runSync("DELETE FROM transactions WHERE id = ?", id);
      loadTransactions();
    },
    [loadTransactions]
  );

  // 📌 4. Обновление существующей записи
  const updateTransaction = useCallback(
    (id: string, data: Partial<Omit<Transaction, "id">>) => {
      const fields: string[] = [];
      const values: any[] = [];

      Object.entries(data).forEach(([key, value]) => {
        fields.push(`${key} = ?`);
        values.push(value);
      });

      values.push(id);

      db.runSync(
        `UPDATE transactions SET ${fields.join(", ")} WHERE id = ?`,
        ...values
      );

      loadTransactions();
    },
    [loadTransactions]
  );

  // 📌 5. Получение записи по ID
  const getById = useCallback((id: string): Transaction | null => {
    const row = db.getFirstSync<Transaction>(
      "SELECT * FROM transactions WHERE id = ?",
      id
    );
    return row ?? null;
  }, []);

  // 📌 Загружаем транзакции при старте
  useEffect(() => {
    loadTransactions();
  }, []);

  // 📌 Вычисление totals
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);

  const balance = totalIncome - totalExpense;

  return {
    transactions,
    loading,
    loadTransactions,
    addTransaction,
    deleteTransaction,
    updateTransaction,
    getById,
    totalIncome,
    totalExpense,
    balance,
  };
}

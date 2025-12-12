import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { db } from "../../db/database";

type User = { email: string };

type AuthContextType = {
  user: User | null;
  isAuth: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

const USER_KEY = "userEmail";

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      const email = await AsyncStorage.getItem(USER_KEY);
      setUser(email ? { email } : null);
      setLoading(false);
    };
    restore();
  }, []);

  const register = async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const createdAt = new Date().toISOString();

    // если уже есть такой email — выбросим ошибку
    const existing = db.getFirstSync<{ email: string }>(
      "SELECT email FROM users WHERE email = ?",
      normalized
    );
    if (existing) {
      throw new Error("USER_EXISTS");
    }

    db.runSync(
      "INSERT INTO users (email, password, createdAt) VALUES (?, ?, ?)",
      normalized,
      password,
      createdAt
    );
  };

  const login = async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();

    const row = db.getFirstSync<{ email: string; password: string }>(
      "SELECT email, password FROM users WHERE email = ?",
      normalized
    );

    if (!row || row.password !== password) {
      throw new Error("INVALID_CREDENTIALS");
    }

    await AsyncStorage.setItem(USER_KEY, row.email);
    setUser({ email: row.email });
  };

  const logout = async () => {
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuth: !!user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

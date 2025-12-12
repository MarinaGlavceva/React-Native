import { openDatabaseSync } from "expo-sqlite";

export const db = openDatabaseSync("finmate.db");

export function initDB() {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS users (
      email TEXT PRIMARY KEY NOT NULL,
      password TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      userEmail TEXT NOT NULL,
      type TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      createdAt TEXT NOT NULL
    );
  `);
}

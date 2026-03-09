// Database connection module
// This will be used from the Electron main process via IPC

import Database from "better-sqlite3";
import path from "path";
import { app } from "electron";
import { runMigrations } from "./migrate";
import { seed } from "./seed";

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!db) {
    const dbPath =
      process.env.NODE_ENV === "development"
        ? path.join(process.cwd(), "kb-dev.db")
        : path.join(app.getPath("userData"), "knowledge-base.db");

    db = new Database(dbPath);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");

    // Run pending migrations
    const result = runMigrations(db);
    if (result.applied.length > 0) {
      console.log(`Applied migrations: ${result.applied.join(", ")}`);
    }

    // Seed with sample data in development
    if (process.env.NODE_ENV === "development") {
      seed(db);
    }
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

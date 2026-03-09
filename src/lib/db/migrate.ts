// Migration runner for the Knowledge Base SQLite database
// Reads numbered .sql files from the migrations/ directory and applies them in order

import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const MIGRATIONS_DIR = path.join(__dirname, "migrations");

export function ensureMigrationsTable(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

export function getAppliedMigrations(db: Database.Database): Set<string> {
  ensureMigrationsTable(db);
  const rows = db.prepare("SELECT name FROM _migrations").all() as { name: string }[];
  return new Set(rows.map((r) => r.name));
}

export function getPendingMigrations(db: Database.Database): string[] {
  const applied = getAppliedMigrations(db);

  // Read .sql files from migrations dir, sorted by name
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  return files.filter((f) => !applied.has(f));
}

export function runMigrations(db: Database.Database): { applied: string[] } {
  const pending = getPendingMigrations(db);

  if (pending.length === 0) {
    return { applied: [] };
  }

  const applied: string[] = [];

  for (const file of pending) {
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), "utf-8");

    db.transaction(() => {
      db.exec(sql);
      db.prepare("INSERT OR IGNORE INTO _migrations (name) VALUES (?)").run(file);
    })();

    applied.push(file);
  }

  return { applied };
}

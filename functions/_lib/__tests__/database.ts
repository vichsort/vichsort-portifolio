import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import type { Database, SqlValue, Statement } from '../types.ts';

/**
 * The D1 binding over a real SQLite in memory, with the real migrations applied
 * in order. Only what the API uses (../types.ts).
 */

const MIGRATIONS = fileURLToPath(
  new URL('../../../migrations/', import.meta.url),
);

class LocalStatement implements Statement {
  private db: DatabaseSync;
  private sql: string;
  private values: SqlValue[];

  constructor(db: DatabaseSync, sql: string, values: SqlValue[] = []) {
    this.db = db;
    this.sql = sql;
    this.values = values;
  }
  bind(...values: SqlValue[]) {
    return new LocalStatement(this.db, this.sql, values);
  }
  async first() {
    return this.db.prepare(this.sql).get(...this.values) ?? null;
  }
  async run() {
    return this.db.prepare(this.sql).run(...this.values);
  }
}

export function openDatabase({ migrated = true } = {}) {
  const sqlite = new DatabaseSync(':memory:');
  if (migrated)
    for (const file of readdirSync(MIGRATIONS).sort())
      sqlite.exec(readFileSync(MIGRATIONS + file, 'utf-8'));

  const db: Database = {
    prepare: (sql) => new LocalStatement(sqlite, sql),
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        for (const statement of statements) await statement.run();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };

  /** Rows as plain objects, to compare. */
  const rows = (sql: string) =>
    sqlite
      .prepare(sql)
      .all()
      .map((row) => ({ ...row }));

  return { db, rows };
}

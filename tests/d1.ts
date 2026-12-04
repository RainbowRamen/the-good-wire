// A stand-in for Cloudflare D1 built on Node's own SQLite, so server code can be tested locally.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

type Val = string | number | null | bigint | Uint8Array;

class Stmt {
  constructor(private db: DatabaseSync, private sql: string, private params: Val[] = []) {}
  bind(...params: Val[]) { return new Stmt(this.db, this.sql, params); }
  async all<T>() { return { results: this.db.prepare(this.sql).all(...this.params) as T[], success: true, meta: {} }; }
  async first<T>() { return (this.db.prepare(this.sql).get(...this.params) as T) ?? null; }
  async run() { this.db.prepare(this.sql).run(...this.params); return { success: true, meta: {} }; }
  exec() { this.db.prepare(this.sql).run(...this.params); }
}

export function makeD1(): D1Database & { raw: DatabaseSync } {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync('migrations/0001_init.sql', 'utf8'));
  const api = {
    raw: db,
    prepare: (sql: string) => new Stmt(db, sql),
    async batch(stmts: Stmt[]) {
      db.exec('BEGIN');
      try { stmts.forEach((s) => s.exec()); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
      return [];
    },
    async exec(sql: string) { db.exec(sql); return { count: 0, duration: 0 }; },
  };
  return api as unknown as D1Database & { raw: DatabaseSync };
}

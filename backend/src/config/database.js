import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const migrationsDir = path.join(backendDir, 'database/migrations');

function resolveDatabasePath(dbPath) {
  return dbPath === ':memory:' ? dbPath : path.resolve(backendDir, dbPath);
}

// Every migration uses IF NOT EXISTS, so running them on each start is safe.
function runMigrations(db) {
  const files = readdirSync(migrationsDir).filter((name) => name.endsWith('.sql')).sort();
  for (const file of files) {
    db.exec(readFileSync(path.join(migrationsDir, file), 'utf8'));
  }
}

export function createDatabase(dbPath = process.env.DB_PATH || 'data/tasks.db') {
  const location = resolveDatabasePath(dbPath);
  if (location !== ':memory:') {
    mkdirSync(path.dirname(location), { recursive: true });
  }

  const db = new DatabaseSync(location);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  // SQLite's own lower() only handles English letters; this one handles all of Unicode.
  db.function('unicode_lower', { deterministic: true }, (value) => String(value ?? '').toLowerCase());
  runMigrations(db);
  return db;
}

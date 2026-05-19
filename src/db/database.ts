import { openDatabaseAsync, SQLiteDatabase, SQLiteExecuteAsyncResult } from "expo-sqlite";
import { MINIMARKET_SQL } from "./schema";

const DB_NAME = "minimarket.db";
let db: SQLiteDatabase | null = null;
let initialized = false;
let openingPromise: Promise<SQLiteDatabase> | null = null;

function getDatabase(): never {
  throw new Error("Synchronous access to database is not supported. Use ensureDatabase() instead.");
}

function stripComments(sql: string) {
  return sql
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      return trimmed.startsWith("--") ? "" : line;
    })
    .join("\n");
}

function splitStatements(sql: string): string[] {
  const cleanSql = stripComments(sql);
  const lines = cleanSql.split(/\r?\n/);
  const statements: string[] = [];
  let current = "";
  let insideTrigger = false;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (line.length === 0) continue;

    const upper = line.trim().toUpperCase();

    if (!insideTrigger && upper.startsWith("CREATE TRIGGER")) {
      insideTrigger = true;
    }

    current += `${line}\n`;

    if (insideTrigger) {
      if (upper.endsWith("END;") || upper === "END;") {
        statements.push(current.trim());
        current = "";
        insideTrigger = false;
      }
      continue;
    }

    if (line.endsWith(";")) {
      statements.push(current.trim());
      current = "";
    }
  }

  if (current.trim().length > 0) {
    statements.push(current.trim());
  }

  return statements
    .map((statement) => statement.replace(/;\s*$/, "").trim())
    .filter(Boolean);
}

export async function fetchAll<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const database = await ensureDatabase();
  const statement = await database.prepareAsync(sql);

  try {
    const result = params.length > 0 ? await statement.executeAsync(...(params as any)) : await statement.executeAsync();
    return await (result as SQLiteExecuteAsyncResult<T>).getAllAsync();
  } finally {
    await statement.finalizeAsync();
  }
}

export async function fetchOne<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const database = await ensureDatabase();
  const statement = await database.prepareAsync(sql);

  try {
    const result = params.length > 0 ? await statement.executeAsync(...(params as any)) : await statement.executeAsync();
    return await (result as SQLiteExecuteAsyncResult<T>).getFirstAsync();
  } finally {
    await statement.finalizeAsync();
  }
}

interface SqlWriteResult {
  lastInsertRowId: number;
  changes: number;
}

export async function executeSql(sql: string, params: any[] = []): Promise<SqlWriteResult> {
  const database = await ensureDatabase();
  const statement = await database.prepareAsync(sql);
  try {
    const result = await statement.executeAsync(...(params as any));
    return {
      lastInsertRowId: result.lastInsertRowId,
      changes: result.changes,
    };
  } finally {
    await statement.finalizeAsync();
  }
}

export async function initDatabase(): Promise<void> {
  if (initialized) {
    return;
  }

  const database = await ensureDatabase();
  await database.execAsync("PRAGMA foreign_keys = ON;");

  const versionRow = await fetchOne<{ user_version: number }>("PRAGMA user_version;");
  const userVersion = versionRow?.user_version ?? 0;

  if (userVersion === 0) {
    const statements = splitStatements(MINIMARKET_SQL);
    console.log(`[DB] Total statements a ejecutar: ${statements.length}`);
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (!statement) continue;
      try {
        console.log(`[DB] Ejecutando [${i + 1}/${statements.length}]: ${statement.substring(0, 80).replace(/\n/g, ' ')}`);
        await database.execAsync(statement);
      } catch (e) {
        console.error(`[DB] ❌ Falló statement [${i + 1}]: ${statement.substring(0, 150).replace(/\n/g, ' ')}`);
        console.error('[DB] Error:', e);
        throw new Error(`Statement [${i + 1}] falló: ${e}`);
      }
    }
    await database.execAsync("PRAGMA user_version = 1;");
    console.log('[DB] ✅ Schema inicializado correctamente');
  }

  initialized = true;
}

export async function runTransaction(operations: () => Promise<void>): Promise<void> {
  const database = await ensureDatabase();
  return database.withTransactionAsync(operations);
}

async function ensureDatabase(): Promise<SQLiteDatabase> {
  if (db) {
    return db;
  }
  if (!openingPromise) {
    openingPromise = openDatabaseAsync(DB_NAME).then(async (database) => {
      db = database;
      await db.execAsync("PRAGMA foreign_keys = ON;");
      return db;
    });
  }
  return openingPromise;
}
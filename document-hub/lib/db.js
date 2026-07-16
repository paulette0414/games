import { createClient } from "@libsql/client";

const globalForDb = globalThis;

function getClient() {
  if (!globalForDb.__smme_turso_client) {
    globalForDb.__smme_turso_client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return globalForDb.__smme_turso_client;
}

let schemaReady = globalForDb.__smme_schema_ready || false;

async function ensureSchema() {
  if (schemaReady) return;
  await getClient().execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'VIEWER',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await getClient().execute(`
    CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL DEFAULT 'blue',
      parent_id TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await getClient().execute(`
    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      stored_name TEXT NOT NULL,
      size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      folder_id TEXT NOT NULL,
      uploaded_by_id TEXT NOT NULL,
      starred INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  schemaReady = true;
  globalForDb.__smme_schema_ready = true;
}

// Returns the first row or null.
export async function dbGet(sql, args = []) {
  await ensureSchema();
  const res = await getClient().execute({ sql, args });
  return res.rows[0] || null;
}

// Returns all matching rows.
export async function dbAll(sql, args = []) {
  await ensureSchema();
  const res = await getClient().execute({ sql, args });
  return res.rows;
}

// For INSERT/UPDATE/DELETE. Returns the raw result (rowsAffected, lastInsertRowid).
export async function dbRun(sql, args = []) {
  await ensureSchema();
  return getClient().execute({ sql, args });
}

// ---------- mappers ----------
export function mapUser(row) {
  if (!row) return null;
  return { id: row.id, name: row.name, username: row.username, role: row.role, passwordHash: row.password_hash };
}
export function mapFolder(row) {
  if (!row) return null;
  return { id: row.id, name: row.name, color: row.color, parentId: row.parent_id, createdAt: row.created_at };
}
export function mapFile(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    storedName: row.stored_name,
    size: Number(row.size),
    mimeType: row.mime_type,
    folderId: row.folder_id,
    uploadedById: row.uploaded_by_id,
    uploadedBy: row.uploaded_by_name,
    starred: !!row.starred,
    createdAt: row.created_at,
  };
}

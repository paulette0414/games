import { scryptSync, randomBytes, randomUUID } from "crypto";
import { createClient } from "@libsql/client";
import { put } from "@vercel/blob";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local", quiet: true });
dotenv.config({ quiet: true }); // also load .env as a fallback, without overriding .env.local values

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  if (!process.env.TURSO_DATABASE_URL || !process.env.TURSO_AUTH_TOKEN) {
    console.error("Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN environment variables.");
    console.error("Set them (e.g. in a .env.local file) before running the seed.");
    process.exit(1);
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error("Missing BLOB_READ_WRITE_TOKEN environment variable.");
    console.error("Create a Vercel Blob store and copy its token before running the seed.");
    process.exit(1);
  }

  const client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });

  await client.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'VIEWER',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await client.execute(`
    CREATE TABLE IF NOT EXISTS folders (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, color TEXT NOT NULL DEFAULT 'blue',
      parent_id TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await client.execute(`
    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, stored_name TEXT NOT NULL, size INTEGER NOT NULL,
      mime_type TEXT NOT NULL, folder_id TEXT NOT NULL, uploaded_by_id TEXT NOT NULL,
      starred INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const passwordHash = hashPassword("password123");

  async function upsertUser(name, username, role) {
    const existing = await client.execute({ sql: "SELECT id FROM users WHERE username = ?", args: [username] });
    if (existing.rows[0]) return existing.rows[0].id;
    const id = randomUUID();
    await client.execute({
      sql: "INSERT INTO users (id, name, username, password_hash, role) VALUES (?, ?, ?, ?, ?)",
      args: [id, name, username, passwordHash, role],
    });
    return id;
  }

  const adminId = await upsertUser("Juan Dela Cruz", "juan.admin", "ADMIN");
  const editorId = await upsertUser("Maria Santos", "maria.editor", "EDITOR");
  const viewerId = await upsertUser("Jose Rizal", "jose.viewer", "VIEWER");

  const existingFolders = await client.execute("SELECT COUNT(*) AS c FROM folders");
  if (Number(existingFolders.rows[0].c) > 0) {
    console.log("Folders already seeded, skipping folder/file seed.");
    console.log("Demo accounts (password: password123): juan.admin (Admin), maria.editor (Editor), jose.viewer (Viewer)");
    return;
  }

  async function createFolder(name, color, parentId) {
    const id = randomUUID();
    await client.execute({
      sql: "INSERT INTO folders (id, name, color, parent_id) VALUES (?, ?, ?, ?)",
      args: [id, name, color, parentId || null],
    });
    return id;
  }

  const finance = await createFolder("Finance", "blue", null);
  const invoices = await createFolder("Invoices", "blue", finance);
  const reports = await createFolder("Reports", "blue", finance);
  const marketing = await createFolder("Marketing", "sky", null);
  const campaigns = await createFolder("Campaigns", "sky", marketing);
  const hr = await createFolder("HR", "slate", null);
  const contracts = await createFolder("Contracts", "slate", hr);
  const projects = await createFolder("Projects", "indigo", null);
  const alpha = await createFolder("Project Alpha", "indigo", projects);

  const demoContent = Buffer.from(
    "This is a sample file from the SMME Team Document Vault seed data.\nUpload your own file to see a real live preview."
  );

  const demoFiles = [
    { name: "Q1_Budget.xlsx", folderId: finance, uploadedById: editorId, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
    { name: "Invoice_00231.pdf", folderId: invoices, uploadedById: adminId, mimeType: "application/pdf" },
    { name: "Invoice_00232.pdf", folderId: invoices, uploadedById: editorId, mimeType: "application/pdf" },
    { name: "Annual_Report_2025.pdf", folderId: reports, uploadedById: adminId, mimeType: "application/pdf" },
    { name: "Brand_Guidelines.pdf", folderId: marketing, uploadedById: viewerId, mimeType: "application/pdf" },
    { name: "Summer_Campaign_Deck.pptx", folderId: campaigns, uploadedById: editorId, mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation" },
    { name: "Employee_Handbook.docx", folderId: hr, uploadedById: adminId, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
    { name: "Contract_Template.docx", folderId: contracts, uploadedById: viewerId, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
    { name: "Alpha_Roadmap.xlsx", folderId: alpha, uploadedById: editorId, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" },
  ];

  for (const f of demoFiles) {
    const key = `uploads/${Date.now()}_${randomBytes(6).toString("hex")}.txt`;
    const blob = await put(key, demoContent, { access: "public", contentType: "text/plain", addRandomSuffix: false });
    await client.execute({
      sql: "INSERT INTO files (id, name, stored_name, size, mime_type, folder_id, uploaded_by_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
      args: [randomUUID(), f.name, blob.url, demoContent.length, f.mimeType, f.folderId, f.uploadedById],
    });
  }

  console.log("Seed complete. Demo accounts (password: password123):");
  console.log("  juan.admin (Admin), maria.editor (Editor), jose.viewer (Viewer)");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

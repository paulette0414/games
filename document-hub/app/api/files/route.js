import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { dbAll, dbGet, dbRun, mapFile } from "@/lib/db";
import { getCurrentUser } from "@/lib/requireUser";
import { generateStoredName, saveFile } from "@/lib/storage";

const SELECT_WITH_USER = `
  SELECT files.*, users.name AS uploaded_by_name
  FROM files
  JOIN users ON users.id = files.uploaded_by_id
`;

export async function GET(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const folderId = searchParams.get("folderId");

  const rows = folderId
    ? await dbAll(`${SELECT_WITH_USER} WHERE files.folder_id = ? ORDER BY files.created_at DESC`, [folderId])
    : await dbAll(`${SELECT_WITH_USER} ORDER BY files.created_at DESC`);

  return NextResponse.json({ files: rows.map(mapFile) });
}

export async function POST(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (user.role === "VIEWER") {
    return NextResponse.json({ error: "Viewers do not have permission to upload." }, { status: 403 });
  }

  const formData = await req.formData();
  const folderId = formData.get("folderId");
  const uploadedFiles = formData.getAll("files");

  if (!folderId) {
    return NextResponse.json({ error: "A folder is required for the upload." }, { status: 400 });
  }
  if (!uploadedFiles.length) {
    return NextResponse.json({ error: "No file was selected." }, { status: 400 });
  }

  const created = [];
  for (const file of uploadedFiles) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const key = generateStoredName(file.name);
    const blobUrl = await saveFile(key, buffer, file.type);

    const id = randomUUID();
    await dbRun(
      "INSERT INTO files (id, name, stored_name, size, mime_type, folder_id, uploaded_by_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [id, file.name, blobUrl, file.size, file.type || "application/octet-stream", folderId, user.id]
    );

    const row = await dbGet(`${SELECT_WITH_USER} WHERE files.id = ?`, [id]);
    created.push(mapFile(row));
  }

  return NextResponse.json({ files: created });
}

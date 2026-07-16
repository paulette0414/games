import { NextResponse } from "next/server";
import { dbAll, dbGet, dbRun, mapFolder } from "@/lib/db";
import { getCurrentUser } from "@/lib/requireUser";
import { deleteStoredFile } from "@/lib/storage";

// Recursively collect a folder's own id plus all descendant folder ids.
async function collectFolderIds(rootId) {
  const all = [rootId];
  const children = await dbAll("SELECT id FROM folders WHERE parent_id = ?", [rootId]);
  for (const child of children) {
    all.push(...(await collectFolderIds(child.id)));
  }
  return all;
}

export async function PATCH(req, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only Admins can rename folders." }, { status: 403 });
  }

  const body = await req.json();
  const updates = [];
  const values = [];
  if (typeof body.name === "string" && body.name.trim()) {
    updates.push("name = ?");
    values.push(body.name.trim());
  }
  if (typeof body.color === "string") {
    updates.push("color = ?");
    values.push(body.color);
  }
  if (!updates.length) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  values.push(params.id);
  await dbRun(`UPDATE folders SET ${updates.join(", ")} WHERE id = ?`, values);

  const folder = mapFolder(await dbGet("SELECT * FROM folders WHERE id = ?", [params.id]));
  if (!folder) return NextResponse.json({ error: "Folder not found." }, { status: 404 });
  return NextResponse.json({ folder });
}

export async function DELETE(req, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only Admins can delete folders." }, { status: 403 });
  }

  const folder = await dbGet("SELECT * FROM folders WHERE id = ?", [params.id]);
  if (!folder) return NextResponse.json({ error: "Folder not found." }, { status: 404 });

  const folderIds = await collectFolderIds(params.id);
  const placeholders = folderIds.map(() => "?").join(",");

  const files = await dbAll(`SELECT stored_name FROM files WHERE folder_id IN (${placeholders})`, folderIds);
  for (const f of files) {
    await deleteStoredFile(f.stored_name);
  }

  await dbRun(`DELETE FROM files WHERE folder_id IN (${placeholders})`, folderIds);
  // Delete child folders first (deepest first) then the folder itself.
  for (const id of [...folderIds].reverse()) {
    await dbRun("DELETE FROM folders WHERE id = ?", [id]);
  }

  return NextResponse.json({ ok: true, deletedFolderIds: folderIds });
}

import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { dbAll, dbGet, dbRun, mapFolder } from "@/lib/db";
import { getCurrentUser } from "@/lib/requireUser";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const rows = await dbAll("SELECT * FROM folders ORDER BY created_at ASC");
  return NextResponse.json({ folders: rows.map(mapFolder) });
}

export async function POST(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (user.role === "VIEWER") {
    return NextResponse.json({ error: "Viewers do not have permission to create folders." }, { status: 403 });
  }

  const { name, parentId, color } = await req.json();
  if (!name || !name.trim()) {
    return NextResponse.json({ error: "A folder name is required." }, { status: 400 });
  }

  const id = randomUUID();
  await dbRun("INSERT INTO folders (id, name, color, parent_id) VALUES (?, ?, ?, ?)", [
    id, name.trim(), color || "blue", parentId || null,
  ]);

  const folder = mapFolder(await dbGet("SELECT * FROM folders WHERE id = ?", [id]));
  return NextResponse.json({ folder });
}

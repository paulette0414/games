import { NextResponse } from "next/server";
import { dbGet, dbRun, mapFile } from "@/lib/db";
import { getCurrentUser } from "@/lib/requireUser";
import { deleteStoredFile } from "@/lib/storage";

export async function GET(req, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const row = await dbGet("SELECT * FROM files WHERE id = ?", [params.id]);
  if (!row) return NextResponse.json({ error: "File not found." }, { status: 404 });

  // stored_name holds the Vercel Blob public URL — fetch it server-side so we can
  // control the Content-Disposition header (original filename, inline vs attachment).
  const blobRes = await fetch(row.stored_name);
  if (!blobRes.ok) {
    return NextResponse.json({ error: "Could not retrieve the file from storage." }, { status: 502 });
  }
  const buffer = Buffer.from(await blobRes.arrayBuffer());

  const { searchParams } = new URL(req.url);
  const disposition = searchParams.get("disposition") === "attachment" ? "attachment" : "inline";

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": row.mime_type || "application/octet-stream",
      "Content-Disposition": `${disposition}; filename="${encodeURIComponent(row.name)}"`,
      "Cache-Control": "private, max-age=0, no-cache",
    },
  });
}

export async function PATCH(req, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const body = await req.json();
  await dbRun("UPDATE files SET starred = ? WHERE id = ?", [body.starred ? 1 : 0, params.id]);

  const row = await dbGet(
    `SELECT files.*, users.name AS uploaded_by_name FROM files JOIN users ON users.id = files.uploaded_by_id WHERE files.id = ?`,
    [params.id]
  );
  return NextResponse.json({ file: mapFile(row) });
}

export async function DELETE(req, { params }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (user.role === "VIEWER") {
    return NextResponse.json({ error: "Viewers do not have permission to delete." }, { status: 403 });
  }

  const row = await dbGet("SELECT * FROM files WHERE id = ?", [params.id]);
  if (!row) return NextResponse.json({ error: "File not found." }, { status: 404 });

  await deleteStoredFile(row.stored_name);
  await dbRun("DELETE FROM files WHERE id = ?", [params.id]);

  return NextResponse.json({ ok: true });
}

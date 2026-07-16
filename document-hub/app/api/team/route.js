import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { dbAll, dbGet, dbRun } from "@/lib/db";
import { getCurrentUser } from "@/lib/requireUser";
import { hashPassword } from "@/lib/password";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  const rows = await dbAll("SELECT id, name, username, role FROM users ORDER BY created_at ASC");
  return NextResponse.json({ users: rows });
}

export async function POST(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only Admins can create new accounts." }, { status: 403 });
  }

  const { name, username, password, role } = await req.json();
  if (!name?.trim() || !username?.trim() || !password?.trim()) {
    return NextResponse.json({ error: "Name, username, and password are required." }, { status: 400 });
  }
  if (!["ADMIN", "EDITOR", "VIEWER"].includes(role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  const existing = await dbGet("SELECT id FROM users WHERE username = ?", [username.trim()]);
  if (existing) {
    return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
  }

  const id = randomUUID();
  const passwordHash = hashPassword(password);
  await dbRun("INSERT INTO users (id, name, username, password_hash, role) VALUES (?, ?, ?, ?, ?)", [
    id, name.trim(), username.trim(), passwordHash, role,
  ]);

  const row = await dbGet("SELECT id, name, username, role FROM users WHERE id = ?", [id]);
  return NextResponse.json({ user: row });
}

export async function PATCH(req) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only Admins can manage access." }, { status: 403 });
  }

  const { userId, role } = await req.json();
  if (!["ADMIN", "EDITOR", "VIEWER"].includes(role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  await dbRun("UPDATE users SET role = ? WHERE id = ?", [role, userId]);
  const row = await dbGet("SELECT id, name, username, role FROM users WHERE id = ?", [userId]);
  return NextResponse.json({ user: row });
}

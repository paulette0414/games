import { NextResponse } from "next/server";
import { dbGet, mapUser } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { createSessionCookie, SESSION_COOKIE_NAME } from "@/lib/session";

export async function POST(req) {
  const { username, password } = await req.json();
  if (!username || !password) {
    return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
  }

  const row = await dbGet("SELECT * FROM users WHERE username = ?", [username]);
  const user = mapUser(row);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ error: "Incorrect username or password." }, { status: 401 });
  }

  const res = NextResponse.json({
    user: { id: user.id, name: user.name, username: user.username, role: user.role },
  });
  res.cookies.set(SESSION_COOKIE_NAME, createSessionCookie(user.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

import { NextResponse } from "next/server";
import { dbGet, mapUser } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";

export async function GET() {
  const userId = getSessionUserId();
  if (!userId) return NextResponse.json({ user: null });

  const user = mapUser(await dbGet("SELECT * FROM users WHERE id = ?", [userId]));
  if (!user) return NextResponse.json({ user: null });

  return NextResponse.json({
    user: { id: user.id, name: user.name, username: user.username, role: user.role },
  });
}

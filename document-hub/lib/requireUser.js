import { dbGet, mapUser } from "@/lib/db";
import { getSessionUserId } from "@/lib/session";

export async function getCurrentUser() {
  const userId = getSessionUserId();
  if (!userId) return null;
  const row = await dbGet("SELECT * FROM users WHERE id = ?", [userId]);
  return mapUser(row);
}

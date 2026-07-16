import { createHmac } from "crypto";
import { cookies } from "next/headers";

const SECRET = process.env.SESSION_SECRET || "dev-secret";
const COOKIE_NAME = "filehub_session";

function sign(value) {
  const sig = createHmac("sha256", SECRET).update(value).digest("hex");
  return `${value}.${sig}`;
}

function unsign(signed) {
  const idx = signed.lastIndexOf(".");
  if (idx === -1) return null;
  const value = signed.slice(0, idx);
  const sig = signed.slice(idx + 1);
  const expected = createHmac("sha256", SECRET).update(value).digest("hex");
  if (sig !== expected) return null;
  return value;
}

export function createSessionCookie(userId) {
  return sign(userId);
}

export function getSessionUserId() {
  const raw = cookies().get(COOKIE_NAME)?.value;
  if (!raw) return null;
  return unsign(raw);
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;

import { put, del } from "@vercel/blob";
import { randomBytes } from "crypto";
import path from "path";

export function generateStoredName(originalName) {
  const ext = path.extname(originalName);
  return `uploads/${Date.now()}_${randomBytes(8).toString("hex")}${ext}`;
}

// Uploads the file to Vercel Blob storage and returns its public URL.
export async function saveFile(storedName, buffer, contentType) {
  const blob = await put(storedName, buffer, {
    access: "public",
    contentType: contentType || "application/octet-stream",
    addRandomSuffix: false,
  });
  return blob.url;
}

// storedName here is actually the full blob URL (see routes) — kept for API symmetry.
export async function deleteStoredFile(blobUrl) {
  try {
    await del(blobUrl);
  } catch (e) {
    // already gone, ignore
  }
}

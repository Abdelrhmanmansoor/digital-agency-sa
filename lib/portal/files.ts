/* File storage. Phase 1 keeps bytes in Redis in base64 chunks because the app
   runs on Vercel with no persistent disk; moving to R2/S3 later only means
   replacing the two functions below, since everything else talks to storageKey. */

import { kvGet, kvSet } from "./kv";
import type { FileRecord } from "./types";

export const MAX_FILE_BYTES = 5 * 1024 * 1024;
const CHUNK_CHARS = 300_000; // ~225KB of raw bytes per chunk

export const ALLOWED_MIME = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "text/plain",
  "text/csv",
];

export function isAllowedMime(mimeType: string): boolean {
  return ALLOWED_MIME.includes(mimeType);
}

export async function putFile(
  fileId: string,
  bytes: Buffer,
): Promise<{ storageKey: string; chunks: number }> {
  const storageKey = `portal:file:${fileId}`;
  const base64 = bytes.toString("base64");
  const chunks: [string, string][] = [];
  for (let index = 0; index * CHUNK_CHARS < base64.length; index += 1) {
    chunks.push([
      `${storageKey}:chunk:${index}`,
      base64.slice(index * CHUNK_CHARS, (index + 1) * CHUNK_CHARS),
    ]);
  }
  for (const [key, value] of chunks) {
    await kvSet(key, value);
  }
  return { storageKey, chunks: chunks.length };
}

export async function getFileBytes(record: FileRecord): Promise<Buffer | null> {
  const count = record.chunks ?? 0;
  if (!record.storageKey || count === 0) return null;
  const parts: string[] = [];
  for (let index = 0; index < count; index += 1) {
    const chunk = await kvGet<string>(`${record.storageKey}:chunk:${index}`);
    if (typeof chunk !== "string") return null;
    parts.push(chunk);
  }
  return Buffer.from(parts.join(""), "base64");
}

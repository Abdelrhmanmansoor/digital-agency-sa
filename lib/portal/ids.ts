import { randomBytes } from "node:crypto";

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";

/** Short ids: prefix + base36 timestamp + 4 random chars. */
export function newId(prefix: string): string {
  const stamp = Date.now().toString(36);
  const rand = Array.from(randomBytes(4))
    .map((b) => ALPHABET[b % ALPHABET.length])
    .join("");
  return `${prefix}_${stamp}${rand}`;
}

export function newToken(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function addDays(iso: string, days: number): string {
  return new Date(new Date(iso).getTime() + days * 86_400_000).toISOString();
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.floor((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 86_400_000);
}

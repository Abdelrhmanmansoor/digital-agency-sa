/* Edge-safe portal session check for middleware: no next/headers, no Redis. */

import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.PORTAL_JWT_SECRET ||
    process.env.CLIENT_JWT_SECRET ||
    process.env.JWT_SECRET ||
    "dev-only-portal-secret-do-not-use-in-production-placeholder",
);

export async function verifyPortalTokenEdge(
  token: string,
): Promise<{ sub: string; role: "client" | "admin" } | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    if (typeof payload.sub !== "string") return null;
    return { sub: payload.sub, role: payload.role === "admin" ? "admin" : "client" };
  } catch {
    return null;
  }
}

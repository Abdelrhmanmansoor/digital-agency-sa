/* Portal auth: one signed cookie for clients, the existing admin cookie for the
   owner. Nothing here trusts the client — every API route calls requireActor()
   and checks the role before touching data. */

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { getSession as getAdminSession } from "@/lib/auth";
import { users } from "./store";

export const PORTAL_COOKIE = "portal-token";

export type PortalRole = "client" | "admin";

export interface PortalSession {
  sub: string;
  role: PortalRole;
  email: string;
  name: string;
}

if (process.env.NODE_ENV === "production") {
  if (!process.env.PORTAL_JWT_SECRET && !process.env.CLIENT_JWT_SECRET && !process.env.JWT_SECRET) {
    throw new Error("PORTAL_JWT_SECRET (or CLIENT_JWT_SECRET / JWT_SECRET) is required in production");
  }
}

const SECRET = new TextEncoder().encode(
  process.env.PORTAL_JWT_SECRET ||
    process.env.CLIENT_JWT_SECRET ||
    process.env.JWT_SECRET ||
    "dev-only-portal-secret-do-not-use-in-production-placeholder",
);

export async function createPortalToken(session: PortalSession): Promise<string> {
  return new SignJWT({ ...session })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyPortalToken(token: string): Promise<PortalSession | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    const role = payload.role === "admin" ? "admin" : "client";
    if (typeof payload.sub !== "string") return null;
    return {
      sub: payload.sub,
      role,
      email: typeof payload.email === "string" ? payload.email : "",
      name: typeof payload.name === "string" ? payload.name : "",
    };
  } catch {
    return null;
  }
}

export async function setPortalCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(PORTAL_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearPortalCookie(): Promise<void> {
  const store = await cookies();
  store.set(PORTAL_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
}

/** Who is asking? Client session, or the owner's existing admin session. */
export async function requireActor(): Promise<PortalSession | null> {
  const store = await cookies();
  const token = store.get(PORTAL_COOKIE)?.value;
  if (token) {
    const session = await verifyPortalToken(token);
    if (session) {
      if (session.role === "admin") return session;
      const user = await users.byId(session.sub);
      if (user && user.status === "active") return session;
    }
  }
  const admin = await getAdminSession();
  if (admin) {
    return {
      sub: "admin",
      role: "admin",
      email: typeof admin.email === "string" ? admin.email : "",
      name: "Admin",
    };
  }
  return null;
}

export async function requireClient(): Promise<PortalSession | null> {
  const actor = await requireActor();
  return actor && actor.role === "client" ? actor : null;
}

export async function requireAdmin(): Promise<PortalSession | null> {
  const actor = await requireActor();
  return actor && actor.role === "admin" ? actor : null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}

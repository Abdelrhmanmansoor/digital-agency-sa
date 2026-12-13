import { NextRequest, NextResponse } from "next/server";
import { validateAdmin } from "@/lib/auth";
import { createPortalToken, setPortalCookie, verifyPassword } from "@/lib/portal/auth";
import { nowIso } from "@/lib/portal/ids";
import { activity, users } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as
    | { email?: string; password?: string }
    | null;
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password ?? "";

  if (!email || !password) {
    return NextResponse.json({ error: "missing_credentials" }, { status: 400 });
  }

  /* Owner first: his credentials live in the environment, not in Redis. */
  if (validateAdmin(email, password)) {
    const token = await createPortalToken({
      sub: "admin",
      role: "admin",
      email,
      name: "Admin",
    });
    await setPortalCookie(token);
    return NextResponse.json({ ok: true, role: "admin" });
  }

  const user = await users.byEmail(email);
  if (!user || user.status !== "active" || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
  }

  await users.update(user.id, { lastLoginAt: nowIso() });
  await activity.log({
    actorRole: "client",
    actorId: user.id,
    actorName: user.name,
    action: "login",
    entityType: "user",
    entityId: user.id,
    clientId: user.id,
  });

  const token = await createPortalToken({
    sub: user.id,
    role: "client",
    email: user.email,
    name: user.name,
  });
  await setPortalCookie(token);
  return NextResponse.json({ ok: true, role: "client" });
}

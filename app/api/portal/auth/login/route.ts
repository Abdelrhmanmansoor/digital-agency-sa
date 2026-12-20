import { NextRequest, NextResponse } from "next/server";
import { validateAdmin } from "@/lib/auth";
import { createPortalToken, setPortalCookie, verifyPassword } from "@/lib/portal/auth";
import { nowIso } from "@/lib/portal/ids";
import { activity, users } from "@/lib/portal/store";
import { clearRateLimit, hitRateLimit } from "@/lib/portal/ratelimit";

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

  /* 8 tries per email per 10 minutes, counted in Upstash so it survives
     cold starts and holds across instances. */
  const limitKey = `login:${email}`;
  const limit = await hitRateLimit(limitKey, 8, 600);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "too_many_attempts", retryAfterSeconds: limit.retryAfterSeconds },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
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

  await clearRateLimit(limitKey);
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

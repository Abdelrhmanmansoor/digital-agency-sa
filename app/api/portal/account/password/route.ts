import { NextRequest, NextResponse } from "next/server";
import { hashPassword, requireActor, verifyPassword } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { activity, users } from "@/lib/portal/store";

export const runtime = "nodejs";

/** A client changes their own password. The owner's password lives in env. */
export async function POST(request: NextRequest) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  if (actor.role === "admin") {
    return NextResponse.json({ error: "admin_password_is_managed_in_env" }, { status: 400 });
  }

  const body = (await request.json().catch(() => null)) as
    | { currentPassword?: string; newPassword?: string }
    | null;
  const current = body?.currentPassword ?? "";
  const next = body?.newPassword ?? "";
  if (next.length < 8) return NextResponse.json({ error: "password_too_short" }, { status: 400 });

  const user = await users.byId(actor.sub);
  if (!user) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (!(await verifyPassword(current, user.passwordHash))) {
    return NextResponse.json({ error: "wrong_password" }, { status: 401 });
  }

  await users.update(user.id, { passwordHash: await hashPassword(next) });
  await activity.log({
    actorRole: "client",
    actorId: user.id,
    actorName: user.name,
    action: "user.password_changed",
    entityType: "user",
    entityId: user.id,
    clientId: user.id,
  });

  return NextResponse.json({ ok: true });
}

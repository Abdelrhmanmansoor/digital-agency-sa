import { NextRequest, NextResponse } from "next/server";
import { createPortalToken, hashPassword, setPortalCookie } from "@/lib/portal/auth";
import { nowIso } from "@/lib/portal/ids";
import { queueEventEmail } from "@/lib/portal/events";
import { users } from "@/lib/portal/store";

export const runtime = "nodejs";

/** First visit from an invite link: the client sets their own password. */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as
    | { token?: string; password?: string }
    | null;
  const token = body?.token?.trim();
  const password = body?.password ?? "";

  if (!token || password.length < 8) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }

  const user = await users.byInviteToken(token);
  if (!user) return NextResponse.json({ error: "invite_not_found" }, { status: 404 });
  if (user.inviteExpiresAt && new Date(user.inviteExpiresAt).getTime() < Date.now()) {
    return NextResponse.json({ error: "invite_expired" }, { status: 410 });
  }

  const passwordHash = await hashPassword(password);
  await users.update(user.id, {
    passwordHash,
    status: "active",
    inviteToken: undefined,
    inviteExpiresAt: undefined,
    lastLoginAt: nowIso(),
  });

  await queueEventEmail({
    type: "welcome",
    clientId: user.id,
    recipient: user.email,
    template: "welcome",
    dedupeKey: `user:${user.id}:welcome`,
    payload: { clientName: user.name },
  });

  const session = await createPortalToken({
    sub: user.id,
    role: "client",
    email: user.email,
    name: user.name,
  });
  await setPortalCookie(session);
  return NextResponse.json({ ok: true });
}

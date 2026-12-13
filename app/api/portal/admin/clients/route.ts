import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/portal/auth";
import { addDays, newToken, nowIso } from "@/lib/portal/ids";
import { kvConfigured } from "@/lib/portal/kv";
import { activity, users } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function GET() {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const all = await users.listAll();
  return NextResponse.json({
    clients: all.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      company: user.company,
      status: user.status,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    })),
  });
}

/** Create a client and hand back the invite link for the owner to send himself. */
export async function POST(request: NextRequest) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as
    | { name?: string; email?: string; phone?: string; company?: string; locale?: "ar" | "en" | "fr" }
    | null;

  const name = body?.name?.trim();
  const email = body?.email?.trim().toLowerCase();
  if (!name || !email) {
    return NextResponse.json({ error: "name_and_email_required" }, { status: 400 });
  }

  const inviteToken = newToken(24);
  const inviteExpiresAt = addDays(nowIso(), 7);

  try {
    const user = await users.create({
      name,
      email,
      phone: body?.phone?.trim(),
      company: body?.company?.trim(),
      locale: body?.locale ?? "ar",
      inviteToken,
      inviteExpiresAt,
    });
    await activity.log({
      actorRole: "admin",
      actorId: "admin",
      actorName: "Admin",
      action: "user.created",
      entityType: "user",
      entityId: user.id,
      clientId: user.id,
    });
    const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.solimanx.com";
    return NextResponse.json({
      ok: true,
      client: { id: user.id, name: user.name, email: user.email, status: user.status },
      inviteUrl: `${site}/${user.locale}/portal/activate?token=${inviteToken}`,
      inviteExpiresAt,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "create_failed";
    return NextResponse.json({ error: message }, { status: 409 });
  }
}

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { migrateLegacy } from "@/lib/portal/migrate";

export const runtime = "nodejs";

export async function POST() {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const result = await migrateLegacy();
  return NextResponse.json({ ok: true, result });
}

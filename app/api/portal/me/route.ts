import { NextResponse } from "next/server";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";

export const runtime = "nodejs";

export async function GET() {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  return NextResponse.json({ actor });
}

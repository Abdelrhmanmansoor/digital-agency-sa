import { NextResponse } from "next/server";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { invoices } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function GET() {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const list =
    actor.role === "admin" ? await invoices.listAll() : await invoices.listByClient(actor.sub);
  return NextResponse.json({ invoices: list });
}

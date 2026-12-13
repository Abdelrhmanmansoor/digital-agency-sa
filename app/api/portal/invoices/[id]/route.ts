import { NextRequest, NextResponse } from "next/server";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { invoices } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { id } = await context.params;
  const invoice = await invoices.byId(id);
  if (!invoice) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (actor.role === "client" && invoice.clientId !== actor.sub) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  return NextResponse.json({ invoice });
}

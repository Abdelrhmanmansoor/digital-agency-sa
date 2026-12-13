import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { activity, invoices } from "@/lib/portal/store";
import type { InvoiceStatus } from "@/lib/portal/types";

export const runtime = "nodejs";

const STATUSES: InvoiceStatus[] = ["draft", "sent", "due", "paid", "overdue", "cancelled"];

/** Status changes only: mark paid, cancel, or send a draft. */
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { id } = await context.params;
  const invoice = await invoices.byId(id);
  if (!invoice) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as
    | { status?: string; paymentMethod?: string }
    | null;

  const status =
    body?.status && STATUSES.includes(body.status as InvoiceStatus)
      ? (body.status as InvoiceStatus)
      : null;
  if (!status) return NextResponse.json({ error: "invalid_status" }, { status: 400 });

  const updated = await invoices.update(id, {
    status,
    paidAt: status === "paid" ? new Date().toISOString() : invoice.paidAt,
    paymentMethod: body?.paymentMethod ?? invoice.paymentMethod,
  });

  await activity.log({
    actorRole: "admin",
    actorId: "admin",
    actorName: "Admin",
    action: `invoice.${status}`,
    entityType: "invoice",
    entityId: id,
    clientId: invoice.clientId,
    projectId: invoice.projectId,
    meta: { number: invoice.number },
  });

  return NextResponse.json({ ok: true, invoice: updated });
}

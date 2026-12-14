import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/portal/auth";
import { onInvoiceIssued } from "@/lib/portal/events";
import { kvConfigured } from "@/lib/portal/kv";
import { activity, invoices, projects, users } from "@/lib/portal/store";
import type { InvoiceStatus } from "@/lib/portal/types";

export const runtime = "nodejs";

type Action = "send" | "mark_paid" | "mark_unpaid" | "cancel";

const STATUS_BY_ACTION: Record<Action, InvoiceStatus> = {
  send: "sent",
  mark_paid: "paid",
  mark_unpaid: "sent",
  cancel: "cancelled",
};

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
    | { action?: string; paymentMethod?: string }
    | null;

  const action = body?.action as Action | undefined;
  if (!action || !(action in STATUS_BY_ACTION)) {
    return NextResponse.json({ error: "invalid_action" }, { status: 400 });
  }

  const status = STATUS_BY_ACTION[action];
  const updated = await invoices.update(id, {
    status,
    paidAt: action === "mark_paid" ? new Date().toISOString() : undefined,
    paymentMethod:
      action === "mark_paid" ? (body?.paymentMethod ?? invoice.paymentMethod) : invoice.paymentMethod,
    remindersSent: action === "mark_unpaid" ? 0 : invoice.remindersSent,
  });

  await activity.log({
    actorRole: "admin",
    actorId: "admin",
    actorName: "Admin",
    action: `invoice.${action}`,
    entityType: "invoice",
    entityId: id,
    clientId: invoice.clientId,
    projectId: invoice.projectId,
    meta: { number: invoice.number },
  });

  /* A draft that gets sent now queues the same email a fresh invoice would. */
  if (action === "send" && invoice.status === "draft") {
    const client = await users.byId(invoice.clientId);
    const project = invoice.projectId ? await projects.byId(invoice.projectId) : null;
    if (client) {
      const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.solimanx.com";
      await onInvoiceIssued({
        invoice: updated ?? invoice,
        client,
        project,
        invoiceUrl: `${site}/invoice/${invoice.publicToken ?? ""}`,
      });
    }
  }

  return NextResponse.json({ ok: true, invoice: updated });
}

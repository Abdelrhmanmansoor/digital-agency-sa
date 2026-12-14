import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/portal/auth";
import { onInvoiceIssued } from "@/lib/portal/events";
import { addDays, newToken, nowIso } from "@/lib/portal/ids";
import { kvConfigured } from "@/lib/portal/kv";
import { invoices, projects, users } from "@/lib/portal/store";
import type { InvoiceItem } from "@/lib/portal/types";

export const runtime = "nodejs";

const CURRENCIES = ["SAR", "USD", "EGP", "EUR"] as const;

export async function POST(request: NextRequest) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as
    | {
        clientId?: string;
        projectId?: string;
        items?: { description?: string; qty?: number; unitPrice?: number }[];
        taxRate?: number;
        currency?: string;
        dueDate?: string;
        send?: boolean;
      }
    | null;

  const clientId = body?.clientId;
  if (!clientId) return NextResponse.json({ error: "client_required" }, { status: 400 });

  const client = await users.byId(clientId);
  if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 });

  const items: InvoiceItem[] = (body?.items ?? [])
    .map((item) => ({
      description: String(item.description ?? "").trim(),
      qty: Number(item.qty ?? 1),
      unitPrice: Number(item.unitPrice ?? 0),
    }))
    .filter((item) => item.description.length > 0 && item.qty > 0);

  if (items.length === 0) {
    return NextResponse.json({ error: "items_required" }, { status: 400 });
  }

  const subtotal = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const taxRate = Number(body?.taxRate ?? 0);
  const taxAmount = Math.round(subtotal * taxRate * 100) / 100;
  const currency = (CURRENCIES as readonly string[]).includes(body?.currency ?? "")
    ? (body?.currency as (typeof CURRENCIES)[number])
    : "SAR";
  const issueDate = nowIso();
  const dueDate = body?.dueDate || addDays(issueDate, 7);
  const project = body?.projectId ? await projects.byId(body.projectId) : null;
  const send = body?.send !== false;

  const invoice = await invoices.create({
    number: await invoices.nextNumber(),
    clientId,
    projectId: project?.id,
    items,
    subtotal,
    taxRate,
    taxAmount,
    total: Math.round((subtotal + taxAmount) * 100) / 100,
    currency,
    status: send ? "sent" : "draft",
    issueDate,
    dueDate,
    publicToken: newToken(16),
  });

  if (send) {
    const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.solimanx.com";
    await onInvoiceIssued({
      invoice,
      client,
      project,
      invoiceUrl: `${site}/invoice/${invoice.publicToken}`,
    });
  }

  return NextResponse.json({ ok: true, invoice });
}

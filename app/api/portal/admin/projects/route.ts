import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { activity, projects, users } from "@/lib/portal/store";
import { buildStages, isServiceType } from "@/lib/portal/stages";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as
    | {
        clientId?: string;
        title?: string;
        serviceType?: string;
        description?: string;
        amount?: number;
        currency?: "SAR" | "USD" | "EGP";
        dueAt?: string;
      }
    | null;

  const clientId = body?.clientId;
  const title = body?.title?.trim();
  if (!clientId || !title) {
    return NextResponse.json({ error: "client_and_title_required" }, { status: 400 });
  }

  const client = await users.byId(clientId);
  if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 });

  const serviceType =
    body?.serviceType && isServiceType(body.serviceType) ? body.serviceType : "other";
  const project = await projects.create({
    clientId,
    title,
    serviceType,
    description: body?.description?.trim() ?? "",
    stages: buildStages(serviceType),
    price: body?.amount ? { amount: body.amount, currency: body.currency ?? "SAR" } : undefined,
    dueAt: body?.dueAt,
  });

  await activity.log({
    actorRole: "admin",
    actorId: "admin",
    actorName: "Admin",
    action: "project.created",
    entityType: "project",
    entityId: project.id,
    projectId: project.id,
    clientId,
  });

  return NextResponse.json({ ok: true, project });
}

import { NextRequest, NextResponse } from "next/server";
import { requireActor } from "@/lib/portal/auth";
import { newId, nowIso } from "@/lib/portal/ids";
import { kvConfigured } from "@/lib/portal/kv";
import { activity, messages, projects } from "@/lib/portal/store";
import type { Message } from "@/lib/portal/types";

export const runtime = "nodejs";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { id } = await context.params;
  const project = await projects.byId(id);
  if (!project) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (actor.role === "client" && project.clientId !== actor.sub) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  return NextResponse.json({ messages: await messages.listByProject(project.id) });
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { id } = await context.params;
  const project = await projects.byId(id);
  if (!project) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (actor.role === "client" && project.clientId !== actor.sub) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as { body?: string } | null;
  const text = body?.body?.trim();
  if (!text) return NextResponse.json({ error: "message_required" }, { status: 400 });
  if (text.length > 4000) return NextResponse.json({ error: "message_too_long" }, { status: 413 });

  const record: Message = {
    id: newId("msg"),
    projectId: project.id,
    clientId: project.clientId,
    authorRole: actor.role,
    authorName: actor.name || (actor.role === "admin" ? "Admin" : ""),
    body: text,
    createdAt: nowIso(),
    readByAdmin: actor.role === "admin",
    readByClient: actor.role === "client",
  };
  await messages.create(record);
  await activity.log({
    actorRole: actor.role,
    actorId: actor.role === "admin" ? "admin" : actor.sub,
    actorName: record.authorName,
    action: "message.posted",
    entityType: "message",
    entityId: record.id,
    projectId: project.id,
    clientId: project.clientId,
  });

  return NextResponse.json({ ok: true, message: record });
}

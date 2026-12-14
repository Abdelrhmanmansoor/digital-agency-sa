import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { activity, projects } from "@/lib/portal/store";
import type { ProjectStage } from "@/lib/portal/types";

export const runtime = "nodejs";

/** Edit the project itself: wording, dates, and each stage's note or visibility. */
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { id } = await context.params;
  const project = await projects.byId(id);
  if (!project) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = (await request.json().catch(() => null)) as
    | {
        title?: string;
        description?: string;
        dueAt?: string | null;
        stages?: { key: string; note?: string; clientVisible?: boolean }[];
      }
    | null;

  const stages: ProjectStage[] = project.stages.map((stage) => {
    const patch = body?.stages?.find((entry) => entry.key === stage.key);
    if (!patch) return stage;
    return {
      ...stage,
      note: typeof patch.note === "string" ? patch.note : stage.note,
      clientVisible:
        typeof patch.clientVisible === "boolean" ? patch.clientVisible : stage.clientVisible,
    };
  });

  const updated = await projects.update(id, {
    title: body?.title?.trim() || project.title,
    description: typeof body?.description === "string" ? body.description : project.description,
    dueAt: body?.dueAt === null ? undefined : body?.dueAt || project.dueAt,
    stages,
  });

  await activity.log({
    actorRole: "admin",
    actorId: "admin",
    actorName: "Admin",
    action: "project.edited",
    entityType: "project",
    entityId: id,
    projectId: id,
    clientId: project.clientId,
  });

  return NextResponse.json({ ok: true, project: updated });
}

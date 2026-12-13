import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/portal/auth";
import { onProjectCompleted, onStageReached } from "@/lib/portal/events";
import { kvConfigured } from "@/lib/portal/kv";
import { projects, users } from "@/lib/portal/store";

export const runtime = "nodejs";

/** Start the project or close the current stage; queues the matching email. */
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { start?: boolean };

  const outcome = await projects.advance(id, { start: body.start === true });
  if (!outcome) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const client = await users.byId(outcome.project.clientId);
  if (client) {
    if (outcome.finished) {
      await onProjectCompleted({ project: outcome.project, client });
    } else if (outcome.next) {
      await onStageReached({ project: outcome.project, client, stage: outcome.next });
    }
  }

  return NextResponse.json({
    ok: true,
    project: outcome.project,
    completedStage: outcome.completed?.key ?? null,
    nextStage: outcome.next?.key ?? null,
    finished: outcome.finished,
  });
}

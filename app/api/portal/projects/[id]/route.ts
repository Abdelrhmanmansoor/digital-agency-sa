import { NextRequest, NextResponse } from "next/server";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { files, projects, users } from "@/lib/portal/store";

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

  const client = await users.byId(project.clientId);
  const projectFiles = await files.listByProject(project.id);
  return NextResponse.json({
    project,
    client: client ? { id: client.id, name: client.name, email: client.email } : null,
    files:
      actor.role === "admin"
        ? projectFiles
        : projectFiles.filter((file) => file.clientVisible),
  });
}

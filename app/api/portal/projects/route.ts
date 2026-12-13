import { NextResponse } from "next/server";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { projects, users } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function GET() {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  if (actor.role === "admin") {
    const all = await projects.listAll();
    const clients = await users.listAll();
    const byId = new Map(clients.map((client) => [client.id, client]));
    return NextResponse.json({
      projects: all.map((project) => ({
        ...project,
        clientName: byId.get(project.clientId)?.name ?? "",
        clientEmail: byId.get(project.clientId)?.email ?? "",
      })),
    });
  }

  return NextResponse.json({ projects: await projects.listByClient(actor.sub) });
}

import { NextRequest, NextResponse } from "next/server";
import { requireActor } from "@/lib/portal/auth";
import { isAllowedMime, MAX_FILE_BYTES, putFile } from "@/lib/portal/files";
import { newId } from "@/lib/portal/ids";
import { kvConfigured } from "@/lib/portal/kv";
import { onFileUploaded } from "@/lib/portal/events";
import { files as fileStore, projects, users } from "@/lib/portal/store";
import type { FileKind, FileRecord } from "@/lib/portal/types";

export const runtime = "nodejs";

const KINDS: FileKind[] = ["requirement", "deliverable", "reference", "invoice", "other"];

export async function POST(request: NextRequest) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const upload = form?.get("file");
  const projectId = String(form?.get("projectId") ?? "");
  const kindInput = String(form?.get("kind") ?? "requirement");
  const kind: FileKind = KINDS.includes(kindInput as FileKind)
    ? (kindInput as FileKind)
    : "requirement";

  if (!(upload instanceof File)) {
    return NextResponse.json({ error: "file_required" }, { status: 400 });
  }
  if (upload.size > MAX_FILE_BYTES) {
    return NextResponse.json({ error: "file_too_large", maxBytes: MAX_FILE_BYTES }, { status: 413 });
  }
  if (!isAllowedMime(upload.type)) {
    return NextResponse.json({ error: "file_type_not_allowed", mimeType: upload.type }, { status: 415 });
  }

  const project = await projects.byId(projectId);
  if (!project) return NextResponse.json({ error: "project_not_found" }, { status: 404 });
  if (actor.role === "client" && project.clientId !== actor.sub) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const client = await users.byId(project.clientId);
  if (!client) return NextResponse.json({ error: "client_not_found" }, { status: 404 });

  const id = newId("fil");
  const bytes = Buffer.from(await upload.arrayBuffer());
  const stored = await putFile(id, bytes);

  const record: FileRecord = {
    id,
    projectId: project.id,
    clientId: client.id,
    uploaderRole: actor.role,
    uploaderName: actor.name || (actor.role === "admin" ? "Admin" : client.name),
    name: upload.name,
    mimeType: upload.type || "application/octet-stream",
    size: upload.size,
    kind: actor.role === "admin" ? kind : "requirement",
    clientVisible: true,
    storageKey: stored.storageKey,
    chunks: stored.chunks,
    createdAt: new Date().toISOString(),
  };

  await fileStore.create(record);
  await onFileUploaded({ project, client, file: record, actorRole: actor.role });

  return NextResponse.json({ ok: true, file: record });
}

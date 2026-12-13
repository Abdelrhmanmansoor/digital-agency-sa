import { NextRequest, NextResponse } from "next/server";
import { requireActor } from "@/lib/portal/auth";
import { getFileBytes } from "@/lib/portal/files";
import { kvConfigured } from "@/lib/portal/kv";
import { files } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function GET(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const actor = await requireActor();
  if (!actor) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { id } = await context.params;
  const record = await files.byId(id);
  if (!record) return NextResponse.json({ error: "not_found" }, { status: 404 });

  if (actor.role === "client" && (record.clientId !== actor.sub || !record.clientVisible)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  if (record.externalUrl) {
    return NextResponse.redirect(record.externalUrl);
  }

  const bytes = await getFileBytes(record);
  if (!bytes) return NextResponse.json({ error: "file_bytes_missing" }, { status: 404 });

  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      "Content-Type": record.mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(record.name)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { invoicesDB, StoreConflictError } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const invoice = await invoicesDB.getById(id);
  if (!invoice) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(invoice);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  /* الإصدار الذي رآه المستخدم. إن تغيّرت الفاتورة بعده تُرفض الكتابة
     بتعارض 409 بدل أن تكتب فوق تعديل غيره. */
  const version = typeof body.version === "number" ? body.version : undefined;
  delete body.version;
  try {
    const updated = await invoicesDB.update(id, body, version);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof StoreConflictError) {
      return NextResponse.json({ error: "conflict", current: error.current }, { status: 409 });
    }
    return NextResponse.json({ error: "Write failed" }, { status: 503 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const raw = req.nextUrl.searchParams.get("version");
  const version = raw ? Number(raw) : undefined;
  try {
    const removed = await invoicesDB.delete(id, Number.isFinite(version) ? version : undefined);
    if (!removed) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof StoreConflictError) {
      return NextResponse.json({ error: "conflict", current: error.current }, { status: 409 });
    }
    return NextResponse.json({ error: "Write failed" }, { status: 503 });
  }
}

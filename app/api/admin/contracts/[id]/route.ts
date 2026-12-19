import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { contractsDB, StoreConflictError } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const contract = await contractsDB.getById(id);
  if (!contract) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(contract);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const version = typeof body.version === "number" ? body.version : undefined;
  delete body.version;
  try {
    const updated = await contractsDB.update(id, body, version);
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof StoreConflictError) {
      return NextResponse.json({ error: "conflict", current: error.current }, { status: 409 });
    }
    return NextResponse.json({ error: "Write failed" }, { status: 503 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await contractsDB.delete(id);
  } catch (error) {
    if (error instanceof StoreConflictError) {
      return NextResponse.json({ error: "conflict", current: error.current }, { status: 409 });
    }
    return NextResponse.json({ error: "Write failed" }, { status: 503 });
  }
  return NextResponse.json({ success: true });
}

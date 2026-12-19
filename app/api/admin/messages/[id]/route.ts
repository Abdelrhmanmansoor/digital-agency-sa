import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { messagesDB } from "@/lib/db";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(id)) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  const deleted = await messagesDB.delete(id);
  if (!deleted) return NextResponse.json({ error: "ما قدرنا نحذف الطلب" }, { status: 404 });
  return NextResponse.json({ deleted: true });
}

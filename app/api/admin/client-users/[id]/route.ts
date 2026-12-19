import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { clientUsersDB } from "@/lib/client-db";
import { removeRecord } from "@/lib/record-store";

/* حذف حساب عميل من الإدارة. يُستخدم لتنظيف حساب تجريبي أو حساب طُلب حذفه،
   ولا يمسّ طلباته أو فواتيره (تلك سجلات مستقلة). */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  if (!/^[a-zA-Z0-9_-]{3,80}$/.test(id)) return NextResponse.json({ error: "معرّف غير صالح" }, { status: 400 });

  const user = await clientUsersDB.getById(id);
  if (!user) return NextResponse.json({ error: "الحساب غير موجود" }, { status: 404 });

  const result = await removeRecord("client-users", id);
  if (!result.ok) return NextResponse.json({ error: "ما قدرنا نحذف الحساب" }, { status: 400 });
  return NextResponse.json({ deleted: true, id });
}

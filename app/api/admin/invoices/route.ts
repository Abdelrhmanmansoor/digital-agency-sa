import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { DocumentNumberError, invoicesDB } from "@/lib/db";
import { isStoreFailure, STORE_UNAVAILABLE_MESSAGE } from "@/lib/store-health";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const invoices = await invoicesDB.getAll();
  return NextResponse.json(invoices);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const invoice = await invoicesDB.create(body);
    return NextResponse.json(invoice, { status: 201 });
  } catch (e) {
    /* تعذّر إسناد رقم: رسالة واضحة ورمز يسمح بإعادة المحاولة، لا 400 غامض. */
    if (e instanceof DocumentNumberError) {
      return NextResponse.json({ error: "ما قدرنا نعطي رقمًا جديدًا. جرّب مرة ثانية." }, { status: 503 });
    }
    /* المخزن لا البيانات: 503 برسالة تقول ذلك. ليلة كاملة ضاعت لأن هذا كان 400. */
    if (isStoreFailure(e)) {
      console.error("store unavailable on create:", e);
      return NextResponse.json({ error: STORE_UNAVAILABLE_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ error: "Invalid data", detail: String(e) }, { status: 400 });
  }
}

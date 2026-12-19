import { NextRequest, NextResponse } from "next/server";
import { STORE_UNAVAILABLE_MESSAGE } from "@/lib/store-health";
import { getSession } from "@/lib/auth";
import { createService, type ServiceSaveInput } from "@/lib/services-store";
import { refreshServicePaths, validateServiceInput } from "@/lib/services-admin";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: ServiceSaveInput;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  const problem = validateServiceInput(body);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  let result;
  try {
    result = await createService(body);
  } catch {
    return NextResponse.json({ error: STORE_UNAVAILABLE_MESSAGE }, { status: 503 });
  }
  if (!result.ok) {
    const message =
      result.reason === "exists" ? "يوجد خدمة بنفس الرابط المختصر" : result.reason === "invalid" ? "بيانات ناقصة" : "ما قدرنا نحفظ. جرّب مرة ثانية.";
    return NextResponse.json({ error: message }, { status: result.reason === "exists" ? 409 : 400 });
  }

  refreshServicePaths(result.service.slug);
  return NextResponse.json({ service: result.service }, { status: 201 });
}

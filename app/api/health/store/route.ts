import { NextResponse } from "next/server";
import { checkStore, STORE_UNAVAILABLE_MESSAGE } from "@/lib/store-health";

export const dynamic = "force-dynamic";

/* فحص عام: لا يكشف بيانات، يقول فقط هل المخزن يكتب ويقرأ، وأي خلفية، وكم
   استغرق. نداء واحد يجيب عن السؤال الذي أخذ ساعة الليلة. */
export async function GET() {
  const health = await checkStore();
  return NextResponse.json(
    {
      ok: health.ok,
      backend: health.backend,
      latencyMs: health.latencyMs,
      message: health.ok ? "المخزن يعمل" : STORE_UNAVAILABLE_MESSAGE,
      ...(health.ok ? {} : { error: health.error }),
    },
    { status: health.ok ? 200 : 503 },
  );
}

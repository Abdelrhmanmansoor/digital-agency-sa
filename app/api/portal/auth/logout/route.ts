import { NextResponse } from "next/server";
import { clearPortalCookie } from "@/lib/portal/auth";

export const runtime = "nodejs";

export async function POST() {
  await clearPortalCookie();
  return NextResponse.json({ ok: true });
}

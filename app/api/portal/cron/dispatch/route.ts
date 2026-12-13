import { NextRequest, NextResponse } from "next/server";
import { kvConfigured } from "@/lib/portal/kv";
import { emailsEnabled, sendPendingEmails } from "@/lib/portal/mailer";
import { runScheduledFollowups } from "@/lib/portal/followups";

export const runtime = "nodejs";

/* Daily cron: build the follow-ups, then send whatever is due. Protected by
   CRON_SECRET because it can send real email. */
async function handle(request: NextRequest) {
  if (!kvConfigured()) {
    return NextResponse.json({ error: "storage_not_configured" }, { status: 503 });
  }
  const secret = process.env.CRON_SECRET;
  const provided =
    request.headers.get("authorization")?.replace("Bearer ", "") ??
    request.nextUrl.searchParams.get("key") ??
    "";
  if (!secret || provided !== secret) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const followups = await runScheduledFollowups();
  const dispatch = await sendPendingEmails(20);

  return NextResponse.json({ ok: true, emailsEnabled: emailsEnabled(), followups, dispatch });
}

export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}

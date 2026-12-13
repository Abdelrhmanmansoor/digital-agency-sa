/* Outbound email. Nothing leaves unless the owner turns it on:
   PORTAL_EMAILS_ENABLED=true plus a RESEND_API_KEY. With PORTAL_EMAILS_TEST_TO
   set, every message is redirected there so the wording can be checked without
   touching a client inbox. */

import { emailEvents } from "./store";
import { renderEmail } from "./templates";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

export function emailsEnabled(): boolean {
  return process.env.PORTAL_EMAILS_ENABLED === "true" && Boolean(process.env.RESEND_API_KEY);
}

export function senderAddress(): string {
  return process.env.PORTAL_EMAIL_FROM || "Solimanx <onboarding@resend.dev>";
}

export interface DispatchResult {
  due: number;
  sent: number;
  failed: number;
  skipped: number;
  detail: string[];
}

export async function sendPendingEmails(limit = 20): Promise<DispatchResult> {
  const queue = await emailEvents.listQueue();
  const now = Date.now();
  const due = queue
    .filter((event) => event.status === "queued")
    .filter((event) => !event.scheduledFor || new Date(event.scheduledFor).getTime() <= now)
    .slice(0, limit);

  const result: DispatchResult = { due: due.length, sent: 0, failed: 0, skipped: 0, detail: [] };

  for (const event of due) {
    if (!emailsEnabled()) {
      await emailEvents.setStatus(event.id, "skipped", {
        error: "emails disabled: set PORTAL_EMAILS_ENABLED=true and RESEND_API_KEY",
      });
      result.skipped += 1;
      continue;
    }

    const { subject, html } = renderEmail(event);
    const recipient = process.env.PORTAL_EMAILS_TEST_TO || event.recipient;

    try {
      const res = await fetch(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from: senderAddress(), to: [recipient], subject, html }),
      });
      const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
      if (!res.ok) {
        await emailEvents.setStatus(event.id, "failed", {
          error: body.message ?? `resend http ${res.status}`,
        });
        result.failed += 1;
        result.detail.push(`${event.type} -> failed: ${body.message ?? res.status}`);
        continue;
      }
      await emailEvents.setStatus(event.id, "sent", {
        providerId: body.id,
        sentAt: new Date().toISOString(),
      });
      result.sent += 1;
      result.detail.push(`${event.type} -> sent to ${recipient}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown error";
      await emailEvents.setStatus(event.id, "failed", { error: message });
      result.failed += 1;
      result.detail.push(`${event.type} -> failed: ${message}`);
    }
  }

  return result;
}

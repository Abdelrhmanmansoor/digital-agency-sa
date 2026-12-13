/* Scheduled follow-ups: invoice reminders, silence follow-ups and the upsell
   prompt after delivery. Meant to be called by a daily cron route; each rule
   dedupes itself so running it more often than daily is harmless. */

import { activity, emailEvents, invoices, projects, users } from "./store";
import { addDays, daysBetween, nowIso } from "./ids";
import type { Invoice, PortalUser, Project } from "./types";

const SILENCE_DAYS = Number(process.env.PORTAL_SILENCE_DAYS ?? 7);
const UPSELL_AFTER_DAYS = Number(process.env.PORTAL_UPSELL_DAYS ?? 14);
const REMINDER_DAYS = [1, 4, 8];

export interface FollowupResult {
  queued: number;
  detail: string[];
}

function invoiceUrlFor(invoice: Invoice): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.solimanx.com";
  return invoice.publicToken ? `${site}/invoice/${invoice.publicToken}` : `${site}/ar/portal`;
}

async function clientFor(invoice: Invoice, cache: Map<string, PortalUser | null>): Promise<PortalUser | null> {
  if (!cache.has(invoice.clientId)) cache.set(invoice.clientId, await users.byId(invoice.clientId));
  return cache.get(invoice.clientId) ?? null;
}

export async function runScheduledFollowups(): Promise<FollowupResult> {
  const today = nowIso();
  const result: FollowupResult = { queued: 0, detail: [] };
  const clientCache = new Map<string, PortalUser | null>();

  /* Invoices: due-soon nudge, then escalating reminders after the due date. */
  const openInvoices = (await invoices.listAll()).filter(
    (invoice) => invoice.status === "sent" || invoice.status === "due" || invoice.status === "overdue",
  );

  for (const invoice of openInvoices) {
    const client = await clientFor(invoice, clientCache);
    if (!client) continue;
    const daysToDue = daysBetween(today, invoice.dueDate);

    if (invoice.status === "sent" && daysToDue <= 3 && daysToDue >= 0) {
      const queued = await emailEvents.queue({
        type: "payment_due",
        clientId: client.id,
        recipient: client.email,
        template: "payment_due",
        invoiceId: invoice.id,
        projectId: invoice.projectId,
        dedupeKey: `invoice:${invoice.id}:due-soon`,
        payload: {
          clientName: client.name,
          invoiceNumber: invoice.number,
          invoiceTotal: invoice.total,
          currency: invoice.currency,
          dueDate: invoice.dueDate.slice(0, 10),
          invoiceUrl: invoiceUrlFor(invoice),
        },
      });
      if (queued) {
        result.queued += 1;
        result.detail.push(`payment_due ${invoice.number}`);
      }
      await invoices.update(invoice.id, { status: "due" });
      continue;
    }

    if (daysToDue < 0) {
      const overdueDays = Math.abs(daysToDue);
      const stage = REMINDER_DAYS.filter((day) => overdueDays >= day).length;
      if (stage > invoice.remindersSent && stage <= REMINDER_DAYS.length) {
        const queued = await emailEvents.queue({
          type: "payment_reminder",
          clientId: client.id,
          recipient: client.email,
          template: "payment_reminder",
          invoiceId: invoice.id,
          projectId: invoice.projectId,
          dedupeKey: `invoice:${invoice.id}:reminder:${stage}`,
          payload: {
            clientName: client.name,
            invoiceNumber: invoice.number,
            invoiceTotal: invoice.total,
            currency: invoice.currency,
            dueDate: invoice.dueDate.slice(0, 10),
            invoiceUrl: invoiceUrlFor(invoice),
          },
        });
        if (queued) {
          result.queued += 1;
          result.detail.push(`payment_reminder ${invoice.number} #${stage}`);
        }
        await invoices.update(invoice.id, { status: "overdue", remindersSent: stage });
      }
    }
  }

  /* Silence: an active project with no activity for a while. */
  const openProjects = (await projects.listAll()).filter(
    (project) => project.status === "active" || project.status === "review",
  );
  for (const project of openProjects) {
    const last = await activity.lastAt({ projectId: project.id });
    const reference = last ?? project.updatedAt;
    if (daysBetween(reference, today) < SILENCE_DAYS) continue;
    const client = await users.byId(project.clientId);
    if (!client) continue;
    const bucket = today.slice(0, 10);
    const queued = await emailEvents.queue({
      type: "silence_followup",
      clientId: client.id,
      recipient: client.email,
      template: "silence_followup",
      projectId: project.id,
      dedupeKey: `project:${project.id}:silence:${bucket}`,
      payload: {
        clientName: client.name,
        projectTitle: project.title,
        days: daysBetween(reference, today),
      },
    });
    if (queued) {
      result.queued += 1;
      result.detail.push(`silence_followup ${project.title}`);
    }
  }

  /* Upsell: a while after delivery, once. */
  const deliveredProjects = (await projects.listAll()).filter(
    (project) => project.status === "delivered" || project.status === "completed",
  );
  for (const project of deliveredProjects) {
    const deliveredAt = project.completedAt ?? project.updatedAt;
    if (daysBetween(deliveredAt, today) < UPSELL_AFTER_DAYS) continue;
    const client = await users.byId(project.clientId);
    if (!client) continue;
    const queued = await emailEvents.queue({
      type: "upsell_prompt",
      clientId: client.id,
      recipient: client.email,
      template: "upsell_prompt",
      projectId: project.id,
      dedupeKey: `project:${project.id}:upsell`,
      payload: {
        clientName: client.name,
        projectTitle: project.title,
        offerText: process.env.PORTAL_UPSELL_TEXT ?? "",
      },
    });
    if (queued) {
      result.queued += 1;
      result.detail.push(`upsell_prompt ${project.title}`);
    }
  }

  return result;
}

export function reminderScheduleDescription(): string {
  return `reminders on days ${REMINDER_DAYS.join(", ")} after due date; silence after ${SILENCE_DAYS} days; upsell ${UPSELL_AFTER_DAYS} days after delivery`;
}

export { addDays };

/* One place that turns a domain event into (a) an activity log line and
   (b) a queued email. Routes call these instead of writing either by hand. */

import { activity, emailEvents } from "./store";
import type { EmailEventType, FileRecord, Invoice, PortalUser, Project, ProjectStage, Role } from "./types";

function clientName(user: PortalUser): string {
  return user.name || user.email;
}

export async function onFileUploaded(args: {
  project: Project;
  client: PortalUser;
  file: FileRecord;
  actorRole: Role;
}): Promise<void> {
  const { project, client, file, actorRole } = args;
  await activity.log({
    actorRole,
    actorId: actorRole === "admin" ? "admin" : client.id,
    actorName: file.uploaderName,
    action: "file.uploaded",
    entityType: "file",
    entityId: file.id,
    projectId: project.id,
    clientId: client.id,
    meta: { name: file.name, size: file.size },
  });
  await emailEvents.queue({
    type: "file_uploaded",
    clientId: client.id,
    recipient: client.email,
    template: "file_uploaded",
    projectId: project.id,
    dedupeKey: `file:${file.id}:uploaded`,
    payload: {
      clientName: clientName(client),
      projectTitle: project.title,
      fileName: file.name,
      uploadedBy: actorRole,
    },
  });
}

export async function onStageReached(args: {
  project: Project;
  client: PortalUser;
  stage: ProjectStage;
}): Promise<void> {
  const { project, client, stage } = args;
  await activity.log({
    actorRole: "admin",
    actorId: "admin",
    actorName: "Admin",
    action: "stage.reached",
    entityType: "project",
    entityId: project.id,
    projectId: project.id,
    clientId: client.id,
    meta: { stage: stage.key, title: stage.titleAr },
  });
  await emailEvents.queue({
    type: "stage_reached",
    clientId: client.id,
    recipient: client.email,
    template: "stage_reached",
    projectId: project.id,
    dedupeKey: `project:${project.id}:stage:${stage.key}:reached`,
    payload: {
      clientName: clientName(client),
      projectTitle: project.title,
      stageTitle: stage.titleAr,
      stageNote: stage.note ?? "",
    },
  });
}

export async function onProjectCompleted(args: {
  project: Project;
  client: PortalUser;
}): Promise<void> {
  const { project, client } = args;
  await activity.log({
    actorRole: "admin",
    actorId: "admin",
    actorName: "Admin",
    action: "project.completed",
    entityType: "project",
    entityId: project.id,
    projectId: project.id,
    clientId: client.id,
  });
  await emailEvents.queue({
    type: "project_completed",
    clientId: client.id,
    recipient: client.email,
    template: "project_completed",
    projectId: project.id,
    dedupeKey: `project:${project.id}:completed`,
    payload: {
      clientName: clientName(client),
      projectTitle: project.title,
    },
  });
}

export async function onInvoiceIssued(args: {
  invoice: Invoice;
  client: PortalUser;
  project?: Project | null;
  invoiceUrl: string;
}): Promise<void> {
  const { invoice, client, project, invoiceUrl } = args;
  await activity.log({
    actorRole: "admin",
    actorId: "admin",
    actorName: "Admin",
    action: "invoice.issued",
    entityType: "invoice",
    entityId: invoice.id,
    clientId: client.id,
    projectId: project?.id,
    meta: { number: invoice.number, total: invoice.total },
  });
  await emailEvents.queue({
    type: "invoice_issued",
    clientId: client.id,
    recipient: client.email,
    template: "invoice_issued",
    projectId: project?.id,
    invoiceId: invoice.id,
    dedupeKey: `invoice:${invoice.id}:issued`,
    payload: {
      clientName: clientName(client),
      projectTitle: project?.title ?? "",
      invoiceNumber: invoice.number,
      invoiceTotal: invoice.total,
      currency: invoice.currency,
      dueDate: invoice.dueDate.slice(0, 10),
      invoiceUrl,
    },
  });
}

export async function queueEventEmail(input: {
  type: EmailEventType;
  clientId: string;
  recipient: string;
  template: string;
  projectId?: string;
  invoiceId?: string;
  dedupeKey: string;
  payload: Record<string, string | number | undefined>;
  scheduledFor?: string;
}): Promise<boolean> {
  const queued = await emailEvents.queue(input);
  return Boolean(queued);
}

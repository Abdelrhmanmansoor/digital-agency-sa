/* Data access for the client portal. One function per real question the app
   asks, so routes never assemble Redis keys themselves.

   Read-modify-write on the index arrays is fine here: the only writers are the
   owner's admin panel and client uploads, and an entity key outliving its index
   entry is repaired on the next write of that index. See docs/portal-spec.md. */

import { kvDel, kvGet, kvGetMany, kvSet, kvSetMany } from "./kv";
import { newId, nowIso } from "./ids";
import type {
  ActivityEntry,
  EmailEvent,
  EmailEventStatus,
  EmailEventType,
  FileRecord,
  Invoice,
  Message,
  PortalUser,
  Project,
  ProjectStage,
} from "./types";

const ALL_USERS = "portal:users:all";
const ALL_PROJECTS = "portal:projects:all";
const EMAIL_QUEUE = "portal:emails:queue";
const ACTIVITY_RECENT = "portal:activity:recent";
const ACTIVITY_CAP = 500;

async function pushIndex(indexKey: string, id: string): Promise<void> {
  const ids = (await kvGet<string[]>(indexKey)) ?? [];
  if (!ids.includes(id)) {
    ids.unshift(id);
    await kvSet(indexKey, ids);
  }
}

async function pushIndexCapped(indexKey: string, id: string, cap: number): Promise<void> {
  const ids = (await kvGet<string[]>(indexKey)) ?? [];
  ids.unshift(id);
  await kvSet(indexKey, ids.slice(0, cap));
}

/* ── users ─────────────────────────────────────────────────────────────── */

export interface NewUserInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  locale?: "ar" | "en" | "fr";
  passwordHash?: string;
  inviteToken?: string;
  inviteExpiresAt?: string;
  legacyId?: string;
}

export const users = {
  async create(input: NewUserInput): Promise<PortalUser> {
    const email = input.email.trim().toLowerCase();
    const existing = await users.byEmail(email);
    if (existing) throw new Error("email_already_registered");
    const user: PortalUser = {
      id: newId("usr"),
      role: "client",
      name: input.name.trim(),
      email,
      phone: input.phone,
      company: input.company,
      locale: input.locale ?? "ar",
      passwordHash: input.passwordHash ?? "",
      status: input.passwordHash ? "active" : "invited",
      inviteToken: input.inviteToken,
      inviteExpiresAt: input.inviteExpiresAt,
      createdAt: nowIso(),
      legacyId: input.legacyId,
    };
    await kvSetMany([
      [`portal:user:${user.id}`, user],
      [`portal:user:email:${email}`, { id: user.id }],
    ]);
    if (user.inviteToken) {
      await kvSet(`portal:user:invite:${user.inviteToken}`, { id: user.id });
    }
    await pushIndex(ALL_USERS, user.id);
    return user;
  },

  async byId(id: string): Promise<PortalUser | null> {
    return kvGet<PortalUser>(`portal:user:${id}`);
  },

  async byEmail(email: string): Promise<PortalUser | null> {
    const pointer = await kvGet<{ id: string }>(`portal:user:email:${email.trim().toLowerCase()}`);
    if (!pointer?.id) return null;
    return users.byId(pointer.id);
  },

  async byInviteToken(token: string): Promise<PortalUser | null> {
    const pointer = await kvGet<{ id: string }>(`portal:user:invite:${token}`);
    if (!pointer?.id) return null;
    return users.byId(pointer.id);
  },

  async update(id: string, patch: Partial<PortalUser>): Promise<PortalUser | null> {
    const current = await users.byId(id);
    if (!current) return null;
    const next: PortalUser = { ...current, ...patch };
    const writes: [string, unknown][] = [[`portal:user:${id}`, next]];
    if (patch.email && patch.email.toLowerCase() !== current.email) {
      writes.push([`portal:user:email:${patch.email.toLowerCase()}`, { id }]);
      await kvDel(`portal:user:email:${current.email}`);
    }
    if (patch.inviteToken) writes.push([`portal:user:invite:${patch.inviteToken}`, { id }]);
    await kvSetMany(writes);
    return next;
  },

  async listAll(): Promise<PortalUser[]> {
    const ids = (await kvGet<string[]>(ALL_USERS)) ?? [];
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:user:${id}`));
    return rows.filter((row): row is PortalUser => Boolean(row)) as PortalUser[];
  },
};

/* ── projects ──────────────────────────────────────────────────────────── */

export interface NewProjectInput {
  clientId: string;
  title: string;
  serviceType: Project["serviceType"];
  description: string;
  stages: ProjectStage[];
  price?: Project["price"];
  dueAt?: string;
  legacyOrderId?: string;
}

export const projects = {
  async create(input: NewProjectInput): Promise<Project> {
    const at = nowIso();
    const project: Project = {
      id: newId("prj"),
      clientId: input.clientId,
      title: input.title.trim(),
      serviceType: input.serviceType,
      description: input.description,
      status: "draft",
      currentStageKey: input.stages[0]?.key ?? "",
      stages: input.stages,
      price: input.price,
      startedAt: at,
      dueAt: input.dueAt,
      createdAt: at,
      updatedAt: at,
      legacyOrderId: input.legacyOrderId,
    };
    await kvSet(`portal:project:${project.id}`, project);
    await pushIndex(ALL_PROJECTS, project.id);
    await pushIndex(`portal:client:${project.clientId}:projects`, project.id);
    return project;
  },

  async byId(id: string): Promise<Project | null> {
    return kvGet<Project>(`portal:project:${id}`);
  },

  async update(id: string, patch: Partial<Project>): Promise<Project | null> {
    const current = await projects.byId(id);
    if (!current) return null;
    const next: Project = { ...current, ...patch, updatedAt: nowIso() };
    await kvSet(`portal:project:${id}`, next);
    return next;
  },

  async listAll(): Promise<Project[]> {
    const ids = (await kvGet<string[]>(ALL_PROJECTS)) ?? [];
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:project:${id}`));
    return rows.filter((row): row is Project => Boolean(row)) as Project[];
  },

  async listByClient(clientId: string): Promise<Project[]> {
    const ids = (await kvGet<string[]>(`portal:client:${clientId}:projects`)) ?? [];
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:project:${id}`));
    return (rows.filter((row): row is Project => Boolean(row)) as Project[]).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  },

  /**
   * Start the project or close the current stage and open the next one.
   * Returns what changed so the caller can queue the right email event.
   */
  async advance(
    id: string,
    options: { start?: boolean } = {},
  ): Promise<{
    project: Project;
    completed?: ProjectStage;
    next?: ProjectStage;
    finished: boolean;
  } | null> {
    const project = await projects.byId(id);
    if (!project) return null;
    const at = nowIso();
    const stages = project.stages.map((stage) => ({ ...stage }));

    if (options.start || project.status === "draft") {
      const first = stages.find((stage) => stage.status === "pending");
      if (first) {
        first.status = "active";
        first.startedAt = at;
      }
      const updated = await projects.update(id, {
        stages,
        status: "active",
        currentStageKey: first?.key ?? project.currentStageKey,
      });
      return { project: updated ?? project, next: first, finished: false };
    }

    const active = stages.find((stage) => stage.status === "active");
    const target = active ?? stages.find((stage) => stage.status === "pending");
    if (!target) {
      const updated = await projects.update(id, { status: "completed", completedAt: at });
      return { project: updated ?? project, finished: true };
    }

    target.status = "done";
    target.completedAt = at;

    const next = stages
      .filter((stage) => stage.status === "pending")
      .sort((a, b) => a.order - b.order)[0];
    if (next) {
      next.status = "active";
      next.startedAt = at;
    }

    const allDone = stages.every((stage) => stage.status === "done" || stage.status === "skipped");
    const updated = await projects.update(id, {
      stages,
      currentStageKey: next?.key ?? target.key,
      status: allDone ? "delivered" : project.status,
    });

    return {
      project: updated ?? project,
      completed: target,
      next,
      finished: allDone,
    };
  },

  /** Mark a delivered project as fully closed. */
  async complete(id: string): Promise<Project | null> {
    return projects.update(id, { status: "completed", completedAt: nowIso() });
  },
};

/* ── files ─────────────────────────────────────────────────────────────── */

export const files = {
  async create(record: FileRecord): Promise<FileRecord> {
    await kvSet(`portal:file:${record.id}`, record);
    await pushIndex(`portal:project:${record.projectId}:files`, record.id);
    return record;
  },

  async byId(id: string): Promise<FileRecord | null> {
    return kvGet<FileRecord>(`portal:file:${id}`);
  },

  async listByProject(projectId: string): Promise<FileRecord[]> {
    const ids = (await kvGet<string[]>(`portal:project:${projectId}:files`)) ?? [];
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:file:${id}`));
    return rows.filter((row): row is FileRecord => Boolean(row)) as FileRecord[];
  },
};

/* ── invoices ──────────────────────────────────────────────────────────── */

export const invoices = {
  async nextNumber(): Promise<string> {
    const counter = (await kvGet<number>("portal:meta:invoice_seq")) ?? 0;
    const next = counter + 1;
    await kvSet("portal:meta:invoice_seq", next);
    return `SOL-${new Date().getFullYear()}-${String(next).padStart(4, "0")}`;
  },

  async create(
    input: Omit<Invoice, "id" | "createdAt" | "updatedAt" | "remindersSent">,
  ): Promise<Invoice> {
    const at = nowIso();
    const invoice: Invoice = {
      ...input,
      id: newId("inv"),
      remindersSent: 0,
      createdAt: at,
      updatedAt: at,
    };
    await kvSet(`portal:invoice:${invoice.id}`, invoice);
    await pushIndex("portal:invoices:all", invoice.id);
    await pushIndex(`portal:client:${invoice.clientId}:invoices`, invoice.id);
    return invoice;
  },

  async byId(id: string): Promise<Invoice | null> {
    return kvGet<Invoice>(`portal:invoice:${id}`);
  },

  async update(id: string, patch: Partial<Invoice>): Promise<Invoice | null> {
    const current = await invoices.byId(id);
    if (!current) return null;
    const next: Invoice = { ...current, ...patch, updatedAt: nowIso() };
    await kvSet(`portal:invoice:${id}`, next);
    return next;
  },

  async listAll(): Promise<Invoice[]> {
    const ids = (await kvGet<string[]>("portal:invoices:all")) ?? [];
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:invoice:${id}`));
    return rows.filter((row): row is Invoice => Boolean(row)) as Invoice[];
  },

  async byPublicToken(token: string): Promise<Invoice | null> {
    const all = await invoices.listAll();
    return all.find((invoice) => invoice.publicToken === token) ?? null;
  },

  async listByClient(clientId: string): Promise<Invoice[]> {
    const ids = (await kvGet<string[]>(`portal:client:${clientId}:invoices`)) ?? [];
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:invoice:${id}`));
    return rows.filter((row): row is Invoice => Boolean(row)) as Invoice[];
  },
};

/* ── messages ──────────────────────────────────────────────────────────── */

export const messages = {
  async create(record: Message): Promise<Message> {
    await kvSet(`portal:message:${record.id}`, record);
    await pushIndex(`portal:project:${record.projectId}:messages`, record.id);
    return record;
  },

  async listByProject(projectId: string): Promise<Message[]> {
    const ids = (await kvGet<string[]>(`portal:project:${projectId}:messages`)) ?? [];
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:message:${id}`));
    return (rows.filter((row): row is Message => Boolean(row)) as Message[]).sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt),
    );
  },
};

/* ── email events ──────────────────────────────────────────────────────── */

export interface QueueEmailInput {
  type: EmailEventType;
  clientId: string;
  recipient: string;
  template: string;
  payload: Record<string, string | number | undefined>;
  projectId?: string;
  invoiceId?: string;
  dedupeKey: string;
  scheduledFor?: string;
}

export const emailEvents = {
  /** Returns null when this exact event was already queued (dedupe key). */
  async queue(input: QueueEmailInput): Promise<EmailEvent | null> {
    const dedupeKey = `portal:email:dedupe:${input.dedupeKey}`;
    const seen = await kvGet<{ id: string }>(dedupeKey);
    if (seen?.id) return null;
    const event: EmailEvent = {
      id: newId("eml"),
      type: input.type,
      clientId: input.clientId,
      projectId: input.projectId,
      invoiceId: input.invoiceId,
      recipient: input.recipient,
      template: input.template,
      payload: input.payload,
      status: "queued",
      dedupeKey: input.dedupeKey,
      scheduledFor: input.scheduledFor,
      createdAt: nowIso(),
    };
    await kvSet(`portal:email:${event.id}`, event);
    await kvSet(dedupeKey, { id: event.id });
    await pushIndex(EMAIL_QUEUE, event.id);
    return event;
  },

  async byId(id: string): Promise<EmailEvent | null> {
    return kvGet<EmailEvent>(`portal:email:${id}`);
  },

  async update(id: string, patch: Partial<EmailEvent>): Promise<EmailEvent | null> {
    const current = await emailEvents.byId(id);
    if (!current) return null;
    const next: EmailEvent = { ...current, ...patch };
    await kvSet(`portal:email:${id}`, next);
    return next;
  },

  async setStatus(
    id: string,
    status: EmailEventStatus,
    extra: Partial<EmailEvent> = {},
  ): Promise<void> {
    await emailEvents.update(id, { status, ...extra });
  },

  async listQueue(): Promise<EmailEvent[]> {
    const ids = (await kvGet<string[]>(EMAIL_QUEUE)) ?? [];
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:email:${id}`));
    return rows.filter((row): row is EmailEvent => Boolean(row)) as EmailEvent[];
  },
};

/* ── activity ──────────────────────────────────────────────────────────── */

export const activity = {
  async log(entry: Omit<ActivityEntry, "id" | "at">): Promise<ActivityEntry> {
    const record: ActivityEntry = { ...entry, id: newId("act"), at: nowIso() };
    await kvSet(`portal:activity:${record.id}`, record);
    await pushIndexCapped(ACTIVITY_RECENT, record.id, ACTIVITY_CAP);
    return record;
  },

  async recent(limit = 50): Promise<ActivityEntry[]> {
    const ids = ((await kvGet<string[]>(ACTIVITY_RECENT)) ?? []).slice(0, limit);
    if (ids.length === 0) return [];
    const rows = await kvGetMany(ids.map((id) => `portal:activity:${id}`));
    return rows.filter((row): row is ActivityEntry => Boolean(row)) as ActivityEntry[];
  },

  /** Newest activity timestamp for a project or client, or null when there is none. */
  async lastAt(filter: { projectId?: string; clientId?: string }): Promise<string | null> {
    const entries = await activity.recent(ACTIVITY_CAP);
    const hit = entries.find(
      (entry) =>
        (filter.projectId ? entry.projectId === filter.projectId : false) ||
        (filter.clientId ? entry.clientId === filter.clientId : false),
    );
    return hit?.at ?? null;
  },
};

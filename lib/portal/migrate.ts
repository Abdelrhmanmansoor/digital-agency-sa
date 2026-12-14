/* One-time import of the legacy client dashboard (client:user:* and
   client:orders:all) into the portal model. Idempotent: anything already
   carrying a legacyId is skipped, and the legacy keys are left untouched so a
   rollback is just ignoring the new data. */

import { kvGet } from "./kv";
import { buildStages } from "./stages";
import { files, invoices, projects, users } from "./store";
import { addDays, newId, newToken, nowIso } from "./ids";
import type { FileRecord, Invoice, Project, ProjectStage } from "./types";

interface LegacyUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  passwordHash: string;
  createdAt: string;
}

interface LegacyDeliveredFile {
  id: string;
  name: string;
  url: string;
  type: string;
  description?: string;
  addedAt: string;
}

interface LegacyOrder {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  serviceType: string;
  serviceNameAr: string;
  serviceNameEn: string;
  status: string;
  title: string;
  description: string;
  requirements: string;
  referenceLinks?: string;
  budget?: string;
  deliveredFiles: LegacyDeliveredFile[];
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: { status: string; note?: string; changedAt: string }[];
}

const STATUS_MAP: Record<string, Project["status"]> = {
  pending: "draft",
  in_progress: "active",
  review: "review",
  delivered: "delivered",
  completed: "completed",
  cancelled: "cancelled",
};

const SERVICE_MAP: Record<string, Project["serviceType"]> = {
  store: "store_design",
  store_design: "store_design",
  website: "website",
  seo: "seo",
  marketing: "marketing",
  theme: "theme",
};

interface LegacyInvoice {
  id: string;
  number: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  items: { descAr: string; descEn?: string; qty: number; unitPrice: number }[];
  subtotal: number;
  vatRate: number;
  vat: number;
  total: number;
  currency: "SAR" | "USD" | "EGP" | "EUR";
  status: "draft" | "sent" | "paid" | "partial" | "cancelled";
  issueDate: string;
  dueDate: string;
  notes?: string;
  publicId?: string;
  createdAt?: string;
}

const INVOICE_STATUS_MAP: Record<LegacyInvoice["status"], Invoice["status"]> = {
  draft: "draft",
  sent: "sent",
  paid: "paid",
  partial: "due",
  cancelled: "cancelled",
};

export interface MigrationResult {
  usersCreated: number;
  projectsCreated: number;
  filesCreated: number;
  invoicesCreated: number;
  skippedProjects: number;
  skippedInvoices: number;
  inviteLinks: string[];
  detail: string[];
}

export async function migrateLegacy(): Promise<MigrationResult> {
  const result: MigrationResult = {
    usersCreated: 0,
    projectsCreated: 0,
    filesCreated: 0,
    invoicesCreated: 0,
    skippedProjects: 0,
    skippedInvoices: 0,
    inviteLinks: [],
    detail: [],
  };

  const legacyOrders = (await kvGet<LegacyOrder[]>("client:orders:all")) ?? [];
  if (legacyOrders.length === 0) {
    result.detail.push("no legacy orders found");
  }

  const existingProjects = await projects.listAll();
  const migratedOrderIds = new Set(
    existingProjects.map((project) => project.legacyOrderId).filter(Boolean) as string[],
  );

  for (const order of legacyOrders) {
    if (migratedOrderIds.has(order.id)) {
      result.skippedProjects += 1;
      continue;
    }

    let user = await users.byEmail(order.userEmail);
    if (!user) {
      const legacyUser = await kvGet<LegacyUser>(`client:user:${order.userId}`);
      user = await users.create({
        name: legacyUser?.name || order.userName || order.userEmail,
        email: order.userEmail,
        phone: legacyUser?.phone,
        company: legacyUser?.company,
        passwordHash: legacyUser?.passwordHash ?? "",
        legacyId: order.userId,
      });
      result.usersCreated += 1;
      result.detail.push(`user ${user.email}`);
    }

    const serviceType = SERVICE_MAP[order.serviceType] ?? "other";
    const stages: ProjectStage[] = buildStages(serviceType);
    const mappedStatus = STATUS_MAP[order.status] ?? "draft";
    if (mappedStatus !== "draft") {
      const at = order.updatedAt || nowIso();
      const activeIndex = mappedStatus === "active" ? 0 : stages.length - 1;
      stages.forEach((stage, index) => {
        if (index < activeIndex) {
          stage.status = "done";
          stage.completedAt = at;
        } else if (index === activeIndex) {
          stage.status = mappedStatus === "active" ? "active" : "done";
          stage.startedAt = at;
          if (mappedStatus !== "active") stage.completedAt = at;
        }
      });
    }

    const project = await projects.create({
      clientId: user.id,
      title: order.title || order.serviceNameAr || order.serviceNameEn || "مشروع",
      serviceType,
      description: order.requirements || order.description || "",
      stages,
      legacyOrderId: order.id,
    });

    await projects.update(project.id, {
      status: mappedStatus,
      createdAt: order.createdAt || project.createdAt,
      startedAt: order.createdAt || project.startedAt,
      completedAt:
        mappedStatus === "completed" || mappedStatus === "delivered" ? order.updatedAt : undefined,
      currentStageKey:
        stages.find((stage) => stage.status === "active")?.key ??
        stages[stages.length - 1]?.key ??
        project.currentStageKey,
    });
    result.projectsCreated += 1;
    result.detail.push(`project ${project.id} <- order ${order.id}`);

    for (const legacyFile of order.deliveredFiles ?? []) {
      const record: FileRecord = {
        id: newId("fil"),
        projectId: project.id,
        clientId: user.id,
        uploaderRole: "admin",
        uploaderName: "Admin",
        name: legacyFile.name || "ملف",
        mimeType: "application/octet-stream",
        size: 0,
        kind: "deliverable",
        clientVisible: true,
        storageKey: "",
        externalUrl: legacyFile.url,
        createdAt: legacyFile.addedAt || nowIso(),
      };
      await files.create(record);
      result.filesCreated += 1;
    }
  }

  /* Invoices live under one legacy key; they carry the client's email, so a
     client whose only trace is an invoice still gets an account + invite. */
  const legacyInvoices = (await kvGet<LegacyInvoice[]>("invoices")) ?? [];
  const existingInvoices = await invoices.listAll();
  const migratedInvoiceIds = new Set(
    existingInvoices.map((invoice) => invoice.legacyInvoiceId).filter(Boolean) as string[],
  );

  for (const legacy of legacyInvoices) {
    if (migratedInvoiceIds.has(legacy.id)) {
      result.skippedInvoices += 1;
      continue;
    }
    const email = (legacy.clientEmail ?? "").trim().toLowerCase();
    if (!email) {
      result.skippedInvoices += 1;
      result.detail.push(`invoice ${legacy.number}: no client email`);
      continue;
    }

    let client = await users.byEmail(email);
    if (!client) {
      const inviteToken = newToken(24);
      client = await users.create({
        name: legacy.clientName || email,
        email,
        phone: legacy.clientPhone,
        inviteToken,
        inviteExpiresAt: addDays(nowIso(), 7),
      });
      result.usersCreated += 1;
      const site = process.env.NEXT_PUBLIC_SITE_URL || "https://www.solimanx.com";
      result.inviteLinks.push(`${site}/ar/portal/activate?token=${inviteToken}`);
      result.detail.push(`client from invoice ${legacy.number}: ${email}`);
    }

    await invoices.create({
      number: legacy.number,
      clientId: client.id,
      items: (legacy.items ?? []).map((item) => ({
        description: item.descAr || item.descEn || "",
        qty: Number(item.qty ?? 1),
        unitPrice: Number(item.unitPrice ?? 0),
      })),
      subtotal: Number(legacy.subtotal ?? 0),
      taxRate: Number(legacy.vatRate ?? 0),
      taxAmount: Number(legacy.vat ?? 0),
      total: Number(legacy.total ?? 0),
      currency: legacy.currency ?? "SAR",
      status: INVOICE_STATUS_MAP[legacy.status] ?? "sent",
      issueDate: legacy.issueDate || nowIso(),
      dueDate: legacy.dueDate || nowIso(),
      publicToken: legacy.publicId,
      legacyInvoiceId: legacy.id,
    });
    result.invoicesCreated += 1;
    result.detail.push(`invoice ${legacy.number} <- ${legacy.id}`);
  }

  return result;
}

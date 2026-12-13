/* One-time import of the legacy client dashboard (client:user:* and
   client:orders:all) into the portal model. Idempotent: anything already
   carrying a legacyId is skipped, and the legacy keys are left untouched so a
   rollback is just ignoring the new data. */

import { kvGet } from "./kv";
import { buildStages } from "./stages";
import { files, projects, users } from "./store";
import { newId, nowIso } from "./ids";
import type { FileRecord, Project, ProjectStage } from "./types";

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

export interface MigrationResult {
  usersCreated: number;
  projectsCreated: number;
  filesCreated: number;
  skippedProjects: number;
  detail: string[];
}

export async function migrateLegacy(): Promise<MigrationResult> {
  const result: MigrationResult = {
    usersCreated: 0,
    projectsCreated: 0,
    filesCreated: 0,
    skippedProjects: 0,
    detail: [],
  };

  const legacyOrders = (await kvGet<LegacyOrder[]>("client:orders:all")) ?? [];
  if (legacyOrders.length === 0) {
    result.detail.push("no legacy orders found");
    return result;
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

  return result;
}

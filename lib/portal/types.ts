/* Portal domain types. Kept in one file so the data model in
   docs/portal-spec.md and the code can be read side by side. */

export type Role = "client" | "admin";
export type Locale = "ar" | "en" | "fr";

export type ProjectStatus =
  | "draft"
  | "active"
  | "paused"
  | "review"
  | "delivered"
  | "completed"
  | "cancelled";

export type StageStatus = "pending" | "active" | "done" | "skipped";

export type ServiceType = "store_design" | "website" | "seo" | "marketing" | "theme" | "other";

export interface PortalUser {
  id: string;
  role: "client";
  name: string;
  email: string;
  phone?: string;
  company?: string;
  locale: Locale;
  passwordHash: string;
  status: "invited" | "active" | "disabled";
  inviteToken?: string;
  inviteExpiresAt?: string;
  createdAt: string;
  lastLoginAt?: string;
  legacyId?: string;
}

export interface ProjectStage {
  key: string;
  titleAr: string;
  titleEn: string;
  order: number;
  status: StageStatus;
  clientVisible: boolean;
  note?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface Money {
  amount: number;
  currency: "SAR" | "USD" | "EGP";
}

export interface Project {
  id: string;
  clientId: string;
  title: string;
  serviceType: ServiceType;
  description: string;
  status: ProjectStatus;
  currentStageKey: string;
  stages: ProjectStage[];
  price?: Money;
  startedAt: string;
  dueAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
  legacyOrderId?: string;
}

export type FileKind = "requirement" | "deliverable" | "reference" | "invoice" | "other";

export interface FileRecord {
  id: string;
  projectId: string;
  clientId: string;
  uploaderRole: Role;
  uploaderName: string;
  name: string;
  mimeType: string;
  size: number;
  kind: FileKind;
  clientVisible: boolean;
  /** Key prefix in Redis where the base64 chunks live; empty for legacy links. */
  storageKey: string;
  /** Legacy delivered-file URLs that were never stored in our storage. */
  externalUrl?: string;
  /** How many chunks were written for this file. */
  chunks?: number;
  createdAt: string;
}

export interface InvoiceItem {
  description: string;
  qty: number;
  unitPrice: number;
}

export type InvoiceStatus = "draft" | "sent" | "due" | "paid" | "overdue" | "cancelled";

export interface Invoice {
  id: string;
  number: string;
  clientId: string;
  projectId?: string;
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  total: number;
  currency: "SAR" | "USD" | "EGP" | "EUR";
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  paidAt?: string;
  paymentMethod?: string;
  publicToken?: string;
  remindersSent: number;
  /** Id of the invoice in the legacy dashboard, when imported. */
  legacyInvoiceId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  projectId: string;
  clientId: string;
  authorRole: Role;
  authorName: string;
  body: string;
  createdAt: string;
  readByAdmin: boolean;
  readByClient: boolean;
}

export type EmailEventType =
  | "welcome"
  | "file_uploaded"
  | "stage_reached"
  | "project_completed"
  | "invoice_issued"
  | "payment_due"
  | "payment_reminder"
  | "silence_followup"
  | "upsell_prompt";

export type EmailEventStatus = "queued" | "sent" | "failed" | "skipped";

export interface EmailEvent {
  id: string;
  type: EmailEventType;
  clientId: string;
  projectId?: string;
  invoiceId?: string;
  recipient: string;
  template: string;
  payload: Record<string, string | number | undefined>;
  status: EmailEventStatus;
  providerId?: string;
  dedupeKey: string;
  scheduledFor?: string;
  sentAt?: string;
  error?: string;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  at: string;
  actorRole: Role | "system";
  actorId: string;
  actorName: string;
  action: string;
  entityType: "project" | "file" | "invoice" | "user" | "message";
  entityId: string;
  projectId?: string;
  clientId?: string;
  meta?: Record<string, string | number | boolean>;
}

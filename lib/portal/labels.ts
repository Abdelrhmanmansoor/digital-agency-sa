import type { InvoiceStatus, ProjectStatus, StageStatus } from "./types";

const PROJECT_LABELS: Record<ProjectStatus, { ar: string; en: string; tone: string }> = {
  draft: { ar: "بانتظار البدء", en: "Not started", tone: "#8b8578" },
  active: { ar: "شغّال دلوقتي", en: "In progress", tone: "#C8A962" },
  paused: { ar: "متوقف مؤقتاً", en: "Paused", tone: "#b98a4b" },
  review: { ar: "تحت المراجعة", en: "In review", tone: "#7fa6c8" },
  delivered: { ar: "تم التسليم", en: "Delivered", tone: "#6fbf8b" },
  completed: { ar: "مكتمل", en: "Completed", tone: "#6fbf8b" },
  cancelled: { ar: "ملغي", en: "Cancelled", tone: "#c86f6f" },
};

const STAGE_LABELS: Record<StageStatus, { ar: string; en: string }> = {
  pending: { ar: "لسه", en: "Pending" },
  active: { ar: "جاري", en: "Active" },
  done: { ar: "تم", en: "Done" },
  skipped: { ar: "تم تخطيها", en: "Skipped" },
};

const INVOICE_LABELS: Record<InvoiceStatus, { ar: string; en: string }> = {
  draft: { ar: "مسودة", en: "Draft" },
  sent: { ar: "مُرسلة", en: "Sent" },
  due: { ar: "مستحقة", en: "Due" },
  paid: { ar: "مدفوعة", en: "Paid" },
  overdue: { ar: "متأخرة", en: "Overdue" },
  cancelled: { ar: "ملغاة", en: "Cancelled" },
};

export function projectStatus(status: ProjectStatus, locale: string) {
  const entry = PROJECT_LABELS[status] ?? PROJECT_LABELS.draft;
  return { label: locale === "ar" ? entry.ar : entry.en, tone: entry.tone };
}

export function stageStatus(status: StageStatus, locale: string): string {
  const entry = STAGE_LABELS[status] ?? STAGE_LABELS.pending;
  return locale === "ar" ? entry.ar : entry.en;
}

export function invoiceStatus(status: InvoiceStatus, locale: string): string {
  const entry = INVOICE_LABELS[status] ?? INVOICE_LABELS.draft;
  return locale === "ar" ? entry.ar : entry.en;
}

export function progressPercent(stages: { status: StageStatus }[]): number {
  if (stages.length === 0) return 0;
  const done = stages.filter((stage) => stage.status === "done" || stage.status === "skipped").length;
  return Math.round((done / stages.length) * 100);
}

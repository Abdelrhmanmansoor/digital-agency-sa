import type { ProjectStage, ServiceType, StageStatus } from "./types";

interface StageTemplate {
  key: string;
  titleAr: string;
  titleEn: string;
  clientVisible?: boolean;
}

/* Stage templates per service. They are copied into the project on creation so
   a single project can be edited without touching the others. */
const TEMPLATES: Record<ServiceType, StageTemplate[]> = {
  store_design: [
    { key: "brief", titleAr: "الاستلام والملف التعريفي", titleEn: "Brief" },
    { key: "design", titleAr: "التصميم (Figma)", titleEn: "Design" },
    { key: "approval", titleAr: "موافقة التصميم", titleEn: "Design approval" },
    { key: "build", titleAr: "البناء على المنصة", titleEn: "Build" },
    { key: "review", titleAr: "المراجعة والتعديلات", titleEn: "Review" },
    { key: "delivery", titleAr: "التسليم", titleEn: "Delivery" },
    { key: "support", titleAr: "المتابعة", titleEn: "Follow-up", clientVisible: false },
  ],
  website: [
    { key: "brief", titleAr: "الاستلام والملف التعريفي", titleEn: "Brief" },
    { key: "design", titleAr: "التصميم", titleEn: "Design" },
    { key: "build", titleAr: "البناء", titleEn: "Build" },
    { key: "review", titleAr: "المراجعة والتعديلات", titleEn: "Review" },
    { key: "delivery", titleAr: "التسليم", titleEn: "Delivery" },
  ],
  seo: [
    { key: "audit", titleAr: "التحليل", titleEn: "Audit" },
    { key: "plan", titleAr: "الخطة", titleEn: "Plan" },
    { key: "execution", titleAr: "التنفيذ", titleEn: "Execution" },
    { key: "report", titleAr: "التقرير", titleEn: "Report" },
  ],
  marketing: [
    { key: "plan", titleAr: "الخطة", titleEn: "Plan" },
    { key: "content", titleAr: "المحتوى", titleEn: "Content" },
    { key: "campaign", titleAr: "الحملة", titleEn: "Campaign" },
    { key: "report", titleAr: "التقرير", titleEn: "Report" },
  ],
  theme: [
    { key: "brief", titleAr: "الاستلام", titleEn: "Brief" },
    { key: "build", titleAr: "التطوير", titleEn: "Development" },
    { key: "review", titleAr: "المراجعة", titleEn: "Review" },
    { key: "delivery", titleAr: "التسليم", titleEn: "Delivery" },
  ],
  other: [
    { key: "brief", titleAr: "الاستلام", titleEn: "Brief" },
    { key: "work", titleAr: "التنفيذ", titleEn: "Work" },
    { key: "delivery", titleAr: "التسليم", titleEn: "Delivery" },
  ],
};

export function isServiceType(value: string): value is ServiceType {
  return value in TEMPLATES;
}

export function buildStages(serviceType: ServiceType): ProjectStage[] {
  const template = TEMPLATES[serviceType] ?? TEMPLATES.other;
  return template.map((stage, index) => ({
    key: stage.key,
    titleAr: stage.titleAr,
    titleEn: stage.titleEn,
    order: index,
    status: "pending" as StageStatus,
    clientVisible: stage.clientVisible !== false,
  }));
}

/** Stages a client is allowed to see (internal ones stay hidden). */
export function visibleStages(stages: ProjectStage[]): ProjectStage[] {
  return stages.filter((stage) => stage.clientVisible).sort((a, b) => a.order - b.order);
}

export function stageLabel(stage: ProjectStage, locale: string): string {
  return locale === "ar" ? stage.titleAr : stage.titleEn;
}

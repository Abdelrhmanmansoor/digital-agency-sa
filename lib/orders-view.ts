import type { OrderStatus } from "@/lib/client-db";

/* ── حالات طلب العميل كما تُقرأ ───────────────────────────────────────────────
   الحالة تأتي من لوحة العميل بأسماء إنجليزية، وتُعرض له هنا بالعربي. الألوان
   من نفس لوحة اللوحة (حبر، كريم، مغرة) مع تمييز بسيط لكل مرحلة. */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "بانتظار البدء",
  in_progress: "قيد التنفيذ",
  review: "في المراجعة",
  delivered: "تم التسليم",
  completed: "مكتمل",
  cancelled: "ملغى",
};

export const ORDER_STATUS_TONE: Record<OrderStatus, { bg: string; fg: string }> = {
  pending: { bg: "#fdf2d8", fg: "#7a5a05" },
  in_progress: { bg: "#eaf1f7", fg: "#1f4f7a" },
  review: { bg: "#f1ecf9", fg: "#553a7a" },
  delivered: { bg: "#fcf0c9", fg: "#725200" },
  completed: { bg: "#e8f3ea", fg: "#1f5b3a" },
  cancelled: { bg: "#f0eeea", fg: "#6b675f" },
};

/* «مفتوح» = كل ما لم يُغلق: بانتظار البدء، قيد التنفيذ، وفي المراجعة. */
export const OPEN_ORDER_STATUSES: OrderStatus[] = ["pending", "in_progress", "review"];

export const ORDER_FILE_TYPE_LABELS: Record<string, string> = {
  design: "تصميم",
  document: "مستند",
  video: "فيديو",
  archive: "ملف مضغوط",
  other: "أخرى",
};

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { renderEmail } from "@/lib/portal/templates";
import type { EmailEvent, EmailEventType } from "@/lib/portal/types";

export const metadata = { robots: { index: false, follow: false } };

/* Read-only preview of every email the portal can send. Renders the same
   template the mailer uses, with sample data, so the wording can be reviewed
   without a single message leaving. */

const SAMPLE_CLIENT = "عميل تجربة";
const SAMPLE_PROJECT = "متجر سارة للعبايات";

const SAMPLES: { type: EmailEventType; title: string; payload: EmailEvent["payload"] }[] = [
  { type: "welcome", title: "أول ما يفعّل حسابه", payload: { clientName: SAMPLE_CLIENT } },
  {
    type: "file_uploaded",
    title: "لما أنت ترفع له ملف",
    payload: { clientName: SAMPLE_CLIENT, projectTitle: SAMPLE_PROJECT, fileName: "logo-final.png", uploadedBy: "admin" },
  },
  {
    type: "file_uploaded",
    title: "لما هو يرفع لك ملف",
    payload: { clientName: SAMPLE_CLIENT, projectTitle: SAMPLE_PROJECT, fileName: "المنتجات.xlsx", uploadedBy: "client" },
  },
  {
    type: "stage_reached",
    title: "لما مرحلة تبدأ",
    payload: { clientName: SAMPLE_CLIENT, projectTitle: SAMPLE_PROJECT, stageTitle: "التصميم (Figma)", stageNote: "" },
  },
  { type: "project_completed", title: "لما المشروع يتسلّم", payload: { clientName: SAMPLE_CLIENT, projectTitle: SAMPLE_PROJECT } },
  {
    type: "invoice_issued",
    title: "لما فاتورة تصدر",
    payload: {
      clientName: SAMPLE_CLIENT,
      invoiceNumber: "SOL-2026-0001",
      invoiceTotal: 1500,
      currency: "SAR",
      dueDate: "2026-12-20",
      invoiceUrl: "#",
    },
  },
  {
    type: "payment_due",
    title: "قبل الاستحقاق 3 أيام",
    payload: {
      clientName: SAMPLE_CLIENT,
      invoiceNumber: "SOL-2026-0001",
      invoiceTotal: 1500,
      currency: "SAR",
      dueDate: "2026-12-20",
      invoiceUrl: "#",
    },
  },
  {
    type: "payment_reminder",
    title: "بعد الاستحقاق (يوم 1 و4 و8)",
    payload: {
      clientName: SAMPLE_CLIENT,
      invoiceNumber: "SOL-2026-0001",
      invoiceTotal: 1500,
      currency: "SAR",
      dueDate: "2026-12-20",
      invoiceUrl: "#",
    },
  },
  { type: "silence_followup", title: "بعد 7 أيام سكوت", payload: { clientName: SAMPLE_CLIENT, projectTitle: SAMPLE_PROJECT, days: 7 } },
  { type: "upsell_prompt", title: "بعد 14 يوم من التسليم", payload: { clientName: SAMPLE_CLIENT, projectTitle: SAMPLE_PROJECT, offerText: "" } },
];

export default async function EmailDraftsPage() {
  const session = await getSession();
  if (!session) redirect("/admin");

  const drafts = SAMPLES.map((sample, index) => {
    const event: EmailEvent = {
      id: `preview_${index}`,
      type: sample.type,
      clientId: "preview",
      recipient: "client@example.com",
      template: sample.type,
      payload: sample.payload,
      status: "skipped",
      dedupeKey: `preview:${index}`,
      createdAt: new Date().toISOString(),
    };
    return { ...sample, ...renderEmail(event) };
  });

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div>
        <h1 style={{ color: "#FAFAF7", fontSize: 22, margin: "0 0 8px" }}>مسودات الإيميلات</h1>
        <p style={{ color: "#8b8578", fontSize: 13, margin: 0, lineHeight: 1.9 }}>
          دي نفس القوالب اللي النظام بيستخدمها، ببيانات تجريبية. مفيش أي إيميل بيطلع منها لحد ما تقرر الكلام
          النهائي وتفعّل الإرسال.
        </p>
      </div>

      {drafts.map((draft) => (
        <div
          key={`${draft.type}-${draft.title}`}
          style={{
            background: "#111110",
            border: "1px solid rgba(250,250,247,0.10)",
            borderRadius: 14,
            padding: 16,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{draft.title}</span>
            <span style={{ fontSize: 12, color: "#8b8578" }}>{draft.type}</span>
          </div>
          <div style={{ fontSize: 13, color: "#C8A962", marginBottom: 10 }}>{draft.subject}</div>
          <iframe
            title={`email-${draft.type}-${draft.title}`}
            srcDoc={draft.html}
            style={{
              width: "100%",
              height: 480,
              border: "1px solid rgba(250,250,247,0.08)",
              borderRadius: 10,
              background: "#f5f3ee",
            }}
          />
        </div>
      ))}
    </div>
  );
}

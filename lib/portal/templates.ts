/* Email templates. Draft Arabic copy — the owner reviews the wording before
   PORTAL_EMAILS_ENABLED is switched on, so nothing here has gone to a client. */

import type { EmailEvent } from "./types";

interface Rendered {
  subject: string;
  html: string;
}

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://www.solimanx.com";

function wrap(title: string, bodyLines: string[], cta?: { label: string; url: string }): string {
  const paragraphs = bodyLines
    .filter(Boolean)
    .map(
      (line) =>
        `<p style="margin:0 0 14px;font-size:15px;line-height:1.8;color:#22201c">${line}</p>`,
    )
    .join("");
  const button = cta
    ? `<p style="margin:26px 0"><a href="${cta.url}" style="display:inline-block;background:#C8A962;color:#0A0A0A;text-decoration:none;padding:13px 26px;border-radius:8px;font-weight:700;font-size:15px">${cta.label}</a></p>`
    : "";
  return `<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f5f3ee;font-family:'Segoe UI',Tahoma,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:28px 18px">
    <div style="text-align:center;padding:18px 0 24px;letter-spacing:2px;font-weight:700;color:#0A0A0A;font-size:18px">سليمان <span style="color:#C8A962">|</span> Solimanx</div>
    <div style="background:#ffffff;border:1px solid #e7e2d6;border-radius:14px;padding:26px 24px">
      <h1 style="margin:0 0 18px;font-size:20px;line-height:1.5;color:#0A0A0A">${title}</h1>
      ${paragraphs}
      ${button}
    </div>
    <p style="text-align:center;color:#8b8578;font-size:12px;line-height:1.9;margin:22px 0 0">
      سليمان اكس — تصميم وتطوير متاجر سلة وزد<br>
      <a href="${SITE}" style="color:#8b8578">solimanx.com</a>
    </p>
  </div>
</body></html>`;
}

function money(value: string | number | undefined, currency: string | undefined): string {
  if (value === undefined) return "";
  return `${value} ${currency ?? "SAR"}`;
}

export function renderEmail(event: EmailEvent): Rendered {
  const name = String(event.payload.clientName ?? "");
  const project = String(event.payload.projectTitle ?? "");
  const cta = `${SITE}/ar/portal`;

  switch (event.type) {
    case "welcome":
      return {
        subject: `أهلاً ${name} — حسابك على سليمان اكس جاهز`,
        html: wrap(
          `أهلاً ${name}`,
          [
            "تم تفعيل حسابك في لوحة العملاء، ومنها تتابع مشروعك خطوة بخطوة، ترفع ملفاتك، وتشوف الفواتير.",
            "أي ملف ترفعه بيوصلني على طول، وأي مرحلة تخلص بتظهر عندك في نفس اللحظة.",
          ],
          { label: "الدخول للوحة", url: cta },
        ),
      };
    case "file_uploaded": {
      const fileName = String(event.payload.fileName ?? "");
      const byAdmin = event.payload.uploadedBy === "admin";
      return {
        subject: byAdmin ? `ملف جديد في مشروع ${project}` : `استلمت ملفك: ${fileName}`,
        html: wrap(
          byAdmin ? "ملف جديد لمشروعك" : "وصلني ملفك",
          byAdmin
            ? [`رفعت لك ملف جديد في مشروع <strong>${project}</strong>: ${fileName}`, "تقدر تشوفه وتحمّله من صفحة المشروع."]
            : [`استلمت الملف <strong>${fileName}</strong> في مشروع <strong>${project}</strong>، وهبدأ فيه.`],
          { label: "فتح المشروع", url: cta },
        ),
      };
    }
    case "stage_reached": {
      const stage = String(event.payload.stageTitle ?? "");
      return {
        subject: `مشروع ${project}: ${stage}`,
        html: wrap(
          `تحديث في مشروع ${project}`,
          [
            `المرحلة الحالية بقت <strong>${stage}</strong>.`,
            String(event.payload.stageNote ?? ""),
          ],
          { label: "متابعة المشروع", url: cta },
        ),
      };
    }
    case "project_completed":
      return {
        subject: `مشروع ${project} اتسلّم`,
        html: wrap(
          `تم تسليم ${project}`,
          [
            "المشروع خلص بالكامل وكل الملفات موجودة في صفحته.",
            "لو حابب نكمل بعد التسليم، عندي عروض متابعة وتسويق بتخلي المتجر يشتغل أحسن — قولي وأنا أجهزلك التفاصيل.",
          ],
          { label: "صفحة المشروع", url: cta },
        ),
      };
    case "invoice_issued":
      return {
        subject: `فاتورة ${String(event.payload.invoiceNumber ?? "")}`,
        html: wrap(
          "فاتورة جديدة",
          [
            `أصدرت لك فاتورة رقم <strong>${String(event.payload.invoiceNumber ?? "")}</strong> بمبلغ <strong>${money(event.payload.invoiceTotal, event.payload.currency as string | undefined)}</strong>.`,
            `تاريخ الاستحقاق: ${String(event.payload.dueDate ?? "")}`,
            String(event.payload.paymentNote ?? ""),
          ],
          { label: "عرض الفاتورة", url: String(event.payload.invoiceUrl ?? cta) },
        ),
      };
    case "payment_due":
      return {
        subject: `تذكير: فاتورة ${String(event.payload.invoiceNumber ?? "")} مستحقة قريب`,
        html: wrap(
          "الفاتورة مستحقة قريب",
          [
            `فاتورة <strong>${String(event.payload.invoiceNumber ?? "")}</strong> بمبلغ <strong>${money(event.payload.invoiceTotal, event.payload.currency as string | undefined)}</strong> مستحقة بتاريخ ${String(event.payload.dueDate ?? "")}.`,
          ],
          { label: "عرض الفاتورة", url: String(event.payload.invoiceUrl ?? cta) },
        ),
      };
    case "payment_reminder":
      return {
        subject: `فاتورة ${String(event.payload.invoiceNumber ?? "")} لسه مستحقة`,
        html: wrap(
          "متابعة فاتورة مستحقة",
          [
            `فاتورة <strong>${String(event.payload.invoiceNumber ?? "")}</strong> بمبلغ <strong>${money(event.payload.invoiceTotal, event.payload.currency as string | undefined)}</strong> عدّت تاريخ استحقاقها (${String(event.payload.dueDate ?? "")}).`,
            "لو اتحوّلت خلاص، ابعتلي صورة التحويل وأنا أسجلها فوراً.",
          ],
          { label: "عرض الفاتورة", url: String(event.payload.invoiceUrl ?? cta) },
        ),
      };
    case "silence_followup":
      return {
        subject: `متابعة مشروع ${project}`,
        html: wrap(
          `عايز أطمن على ${project}`,
          [
            "بقالنا فترة مفيش تحديث من ناحية المشروع.",
            "لو في حاجة محتاجة قرارك أو ملف ناقص منك، قولي وأنا أكمل على طول.",
          ],
          { label: "فتح المشروع", url: cta },
        ),
      };
    case "upsell_prompt":
      return {
        subject: `بعد تسليم ${project} — خطوة تالية تقترحها`,
        html: wrap(
          "خطوة تالية لمتجرك",
          [
            `مشروع <strong>${project}</strong> اتسلّم وخلصنا منه.`,
            String(event.payload.offerText ?? "عندي عرض متابعة شهرية وتشغيل تسويق بيساعد المتجر يجيب مبيعات أكتر."),
          ],
          { label: "أشوف العرض", url: cta },
        ),
      };
    default:
      return {
        subject: "تحديث من سليمان اكس",
        html: wrap("تحديث", ["في تحديث جديد على حسابك."], { label: "فتح اللوحة", url: cta }),
      };
  }
}

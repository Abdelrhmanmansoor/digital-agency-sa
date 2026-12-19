import type { Invoice, PaymentOption } from "@/lib/db";

/* ── حالة الفاتورة كما يراها صاحب العمل ──────────────────────────────────────
   الحالة المخزّنة أربع: مسودة، مرسلة، مدفوعة، ملغاة (و«مدفوعة جزئيًا» من
   الدفعات). «متأخرة» ليست حالة تُحفظ، بل نتيجة تاريخ الاستحقاق: فاتورة
   مرسلة أو مدفوعة جزئيًا ومضى تاريخها. حسابها هنا يمنع أن تبقى فاتورة
   متأخرة معروضة كأنها مرسلة لأن أحدًا نسي تغيير الحالة. */
export type InvoiceState = "draft" | "sent" | "partial" | "paid" | "overdue" | "cancelled";

const STATE_LABELS: Record<InvoiceState, string> = {
  draft: "مسودة",
  sent: "مرسلة",
  partial: "مدفوعة جزئيًا",
  paid: "مدفوعة",
  overdue: "متأخرة",
  cancelled: "ملغاة",
};

export function stateLabel(state: InvoiceState): string {
  return STATE_LABELS[state] ?? state;
}

/** نهاية اليوم بتوقيت الرياض، حتى لا تصبح فاتورة اليوم «متأخرة» قبل انتهائه. */
function endOfDueDay(due: string): number {
  const raw = (due || "").trim();
  if (!raw) return Number.POSITIVE_INFINITY;
  const day = raw.slice(0, 10);
  const parsed = Date.parse(`${day}T23:59:59+03:00`);
  return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
}

export function stateOf(invoice: Invoice, now: number = Date.now()): InvoiceState {
  const stored = invoice.status as InvoiceState;
  if (stored === "paid" || stored === "cancelled" || stored === "draft") return stored;
  const remaining = remainingOf(invoice);
  if (remaining <= 0.005) return "paid";
  if (endOfDueDay(invoice.dueDate) < now) return "overdue";
  return stored === "partial" ? "partial" : "sent";
}

export function remainingOf(invoice: Invoice): number {
  const paid = typeof invoice.totalPaid === "number"
    ? invoice.totalPaid
    : (invoice.payments ?? []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  return Math.max(0, round2((Number(invoice.total) || 0) - paid));
}

export function round2(n: number): number {
  return Math.round((Number(n) || 0) * 100) / 100;
}

/* ── مبالغ وتواريخ ──────────────────────────────────────────────────────────
   أرقام لاتينية بفواصل واضحة: «1,150.00» أسهل على العين في فاتورة من أرقام
   عربية-هندية، ورمز العملة يُكتب بعدها كما يُكتب في المستندات السعودية. */
const CURRENCY_LABEL: Record<string, string> = { SAR: "ر.س", USD: "$", EGP: "ج.م", EUR: "€" };

export function money(n: number): string {
  return (Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyWithCurrency(n: number, currency: string = "SAR"): string {
  return `${money(n)} ${CURRENCY_LABEL[currency] ?? currency}`;
}

export function currencyLabel(currency: string = "SAR"): string {
  return CURRENCY_LABEL[currency] ?? currency;
}

const AR_DATE = new Intl.DateTimeFormat("ar-SA", {
  calendar: "gregory",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Riyadh",
});

export function arabicDate(value?: string): string {
  if (!value) return "—";
  const d = new Date(value.length <= 10 ? `${value}T12:00:00+03:00` : value);
  return Number.isFinite(d.getTime()) ? AR_DATE.format(d) : "—";
}

/* ── الترقيم ────────────────────────────────────────────────────────────────
   سلسلة واحدة يتابعها هو بنفسه: S ثم سبعة أرقام (S0000073 في 13 ديسمبر).
   الرقم التالي يُشتق من أعلى رقم مستخدم في السلسلة، فإن كانت القائمة فارغة
   بدأت من 74 مباشرة بعد آخر فاتورة أصدرها. */
export function seriesNumber(n: number): string {
  return `S${String(Math.max(0, Math.floor(n))).padStart(7, "0")}`;
}

export function nextInvoiceNumber(invoices: Invoice[]): string {
  let highest = 0;
  for (const inv of invoices) {
    const match = /^S(\d{5,})$/.exec((inv.number ?? "").trim());
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return seriesNumber(highest > 0 ? highest + 1 : 74);
}

export function isSeriesNumber(number?: string): boolean {
  return /^S\d{5,}$/.test((number ?? "").trim());
}

/* ── حساب الدفع الواحد ──────────────────────────────────────────────────────
   هو يريد حسابًا واحدًا على الفاتورة، لا حسابين. تُختار الوسيلة المحددة على
   الفاتورة، وإلا أول وسيلة مفعّلة. لا يُطبع أي حساب لم يُفعّله. */
export function primaryPaymentOption(invoice: Invoice): PaymentOption | undefined {
  const options = (invoice.paymentOptions ?? []).filter((o) => o && o.enabled);
  if (!options.length) return undefined;
  const chosen = invoice.selectedPaymentMethod
    ? options.find((o) => o.kind === invoice.selectedPaymentMethod)
    : undefined;
  return chosen ?? options[0];
}

export function hasLegacyBank(invoice: Invoice): boolean {
  return Boolean(invoice.bankName || invoice.iban || invoice.accountHolder);
}

/* ── ملخّص الأعلى: كم لك عند الناس الآن ──────────────────────────────────── */
export interface InvoiceSummary {
  outstanding: number;
  overdueCount: number;
  overdueTotal: number;
  openCount: number;
  draftCount: number;
  paidCount: number;
  paidTotal: number;
}

export function summarize(invoices: Invoice[]): InvoiceSummary {
  const summary: InvoiceSummary = {
    outstanding: 0, overdueCount: 0, overdueTotal: 0, openCount: 0, draftCount: 0, paidCount: 0, paidTotal: 0,
  };
  for (const inv of invoices) {
    const state = stateOf(inv);
    if (state === "paid") {
      summary.paidCount += 1;
      summary.paidTotal += Number(inv.total) || 0;
      continue;
    }
    if (state === "cancelled" || state === "draft") {
      if (state === "draft") summary.draftCount += 1;
      continue;
    }
    const remaining = remainingOf(inv);
    summary.openCount += 1;
    summary.outstanding += remaining;
    if (state === "overdue") {
      summary.overdueCount += 1;
      summary.overdueTotal += remaining;
    }
  }
  summary.outstanding = round2(summary.outstanding);
  summary.overdueTotal = round2(summary.overdueTotal);
  summary.paidTotal = round2(summary.paidTotal);
  return summary;
}

export function dueLabel(invoice: Invoice): string {
  return invoice.dueDate ? `استحقاق ${arabicDate(invoice.dueDate)}` : "بلا تاريخ استحقاق";
}

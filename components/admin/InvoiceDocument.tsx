import type { Invoice } from "@/lib/db";
import InvoiceStamp from "@/components/admin/InvoiceStamp";
import {
  arabicDate,
  currencyLabel,
  hasLegacyBank,
  money,
  primaryPaymentOption,
  round2,
  stateLabel,
  stateOf,
} from "@/lib/invoice-view";

/* ورقة الفاتورة. تُقرأ أولًا على الجوال: عمود واحد، أرقام كبيرة، ولا جدول
   عريض يحتاج سحبًا أفقيًا. وعلى الشاشة الكبيرة تتوزّع على سطرين. الطباعة
   تُخرجها ورقة A4 بيضاء بلا أزرار ولا تنقّل. */

const TONE: Record<string, { bg: string; fg: string }> = {
  draft: { bg: "#efece4", fg: "#5d5a52" },
  sent: { bg: "#eaf1f7", fg: "#1f4f7a" },
  partial: { bg: "#fdf2d8", fg: "#7a5a05" },
  paid: { bg: "#e8f3ea", fg: "#1f5b3a" },
  overdue: { bg: "#fbe9e5", fg: "#8a2f1d" },
  cancelled: { bg: "#f0eeea", fg: "#6b675f" },
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "grid", gap: 2 }}>
      <span style={{ fontSize: 11, color: "var(--muted)" }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

export default function InvoiceDocument({ invoice }: { invoice: Invoice }) {
  const state = stateOf(invoice);
  const tone = TONE[state] ?? TONE.draft;
  const currency = currencyLabel(invoice.currency);
  const payment = primaryPaymentOption(invoice);
  const legacy = !payment && hasLegacyBank(invoice);

  const subtotal = round2(Number(invoice.subtotal) || 0);
  const discount = round2(
    typeof invoice.discountAmount === "number"
      ? invoice.discountAmount
      : invoice.discountType === "percent"
        ? (subtotal * (Number(invoice.discount) || 0)) / 100
        : Number(invoice.discount) || 0,
  );
  const vat = round2(Number(invoice.vat) || 0);
  const extras = round2(Number(invoice.additionalCostsTotal) || 0);
  const total = round2(Number(invoice.total) || 0);

  return (
    <article
      className="inv-doc"
      lang="ar-SA"
      dir="rtl"
      style={{
        background: "#fffefa",
        border: "1px solid var(--line)",
        borderRadius: 14,
        padding: "18px 16px 22px",
        display: "grid",
        gap: 16,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`
        @media print {
          .no-print, .inv-actions, nav, header { display: none !important; }
          .inv-doc { border: 0 !important; border-radius: 0 !important; padding: 0 !important; }
          @page { size: A4; margin: 12mm; }
          body { background: #fff !important; }
        }
      `}</style>

      <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div style={{ display: "grid", gap: 4 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>{invoice.titleAr || "فاتورة"}</h2>
          <span
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 14,
              fontWeight: 700,
              color: "var(--ochre)",
              direction: "ltr",
              textAlign: "start",
            }}
          >
            {invoice.number}
          </span>
        </div>
        <div style={{ display: "grid", justifyItems: "end", gap: 8 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/opt/logo-ink-208.webp" alt="سليمان" width={92} height={33} style={{ height: 33, width: "auto" }} />
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: "3px 9px",
              borderRadius: 20,
              background: tone.bg,
              color: tone.fg,
            }}
          >
            {stateLabel(state)}
          </span>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
        <Field label="تاريخ الإصدار" value={arabicDate(invoice.issueDate)} />
        <Field label="تاريخ الاستحقاق" value={arabicDate(invoice.dueDate)} />
      </div>

      <div style={{ display: "grid", gap: 4, background: "#f7f5ef", borderRadius: 10, padding: "11px 12px" }}>
        <span style={{ fontSize: 11, color: "var(--muted)" }}>فاتورة إلى</span>
        <strong style={{ fontSize: 16 }}>{invoice.clientName || "—"}</strong>
        {invoice.clientCompany && <span style={{ fontSize: 13 }}>{invoice.clientCompany}</span>}
        {invoice.clientEmail && (
          <span style={{ fontSize: 12, color: "var(--muted)", direction: "ltr", textAlign: "start" }}>{invoice.clientEmail}</span>
        )}
        {invoice.clientPhone && (
          <span style={{ fontSize: 12, color: "var(--muted)", direction: "ltr", textAlign: "start" }}>{invoice.clientPhone}</span>
        )}
      </div>

      <div style={{ display: "grid", gap: 0 }}>
        {(invoice.items ?? []).map((item, index) => (
          <div
            key={item.id || index}
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0,1fr) auto",
              gap: 8,
              padding: "11px 0",
              borderTop: index === 0 ? "none" : "1px solid var(--line)",
            }}
          >
            <div style={{ display: "grid", gap: 3, minWidth: 0 }}>
              <strong style={{ fontSize: 14, fontWeight: 700, overflowWrap: "anywhere" }}>
                {item.descAr || item.descEn || "بند"}
              </strong>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>
                {item.qty} × {money(item.unitPrice)} {currency}
              </span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
              {money(item.total)} {currency}
            </span>
          </div>
        ))}
        {(!invoice.items || invoice.items.length === 0) && (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>لا بنود في هذه الفاتورة بعد.</p>
        )}
      </div>

      <div style={{ display: "grid", gap: 7, paddingTop: 12, borderTop: "1px solid var(--line)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
          <span style={{ color: "var(--muted)" }}>المجموع</span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{money(subtotal)} {currency}</span>
        </div>
        {discount > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: "var(--muted)" }}>الخصم</span>
            <span style={{ fontVariantNumeric: "tabular-nums", color: "#8a2f1d" }}>− {money(discount)} {currency}</span>
          </div>
        )}
        {extras > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: "var(--muted)" }}>تكاليف إضافية</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{money(extras)} {currency}</span>
          </div>
        )}
        {vat > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: "var(--muted)" }}>
              ضريبة القيمة المضافة{invoice.vatRate ? ` (${invoice.vatRate}%)` : ""}
            </span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>{money(vat)} {currency}</span>
          </div>
        )}
        {invoice.vatExempt && vat === 0 && (
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
            <span style={{ color: "var(--muted)" }}>ضريبة القيمة المضافة</span>
            <span style={{ color: "var(--muted)" }}>غير خاضعة</span>
          </div>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginTop: 4,
            paddingTop: 10,
            borderTop: "2px solid var(--ink)",
          }}
        >
          <strong style={{ fontSize: 15 }}>الإجمالي المستحق</strong>
          <strong style={{ fontSize: 21, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
            {money(total)} {currency}
          </strong>
        </div>
      </div>

      <div style={{ display: "grid", gap: 6, background: "#fbf7ea", border: "1px solid #ece0bd", borderRadius: 10, padding: "12px" }}>
        <span style={{ fontSize: 11, color: "var(--ochre)", fontWeight: 700 }}>حساب الدفع</span>
        {payment ? (
          <div style={{ display: "grid", gap: 3 }}>
            <strong style={{ fontSize: 14 }}>{payment.label || "تحويل بنكي"}</strong>
            {payment.bankName && <span style={{ fontSize: 12, color: "var(--muted)" }}>{payment.bankName}</span>}
            {payment.accountHolder && <span style={{ fontSize: 12, color: "var(--muted)" }}>{payment.accountHolder}</span>}
            {(payment.iban || payment.accountNumber) && (
              <span
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12.5,
                  letterSpacing: "0.06em",
                  direction: "ltr",
                  textAlign: "start",
                  overflowWrap: "anywhere",
                }}
              >
                {payment.iban || payment.accountNumber}
              </span>
            )}
            {payment.identifier && (
              <span style={{ fontSize: 12, direction: "ltr", textAlign: "start", overflowWrap: "anywhere" }}>{payment.identifier}</span>
            )}
            {payment.instructions && <span style={{ fontSize: 12, color: "var(--muted)" }}>{payment.instructions}</span>}
          </div>
        ) : legacy ? (
          <div style={{ display: "grid", gap: 3 }}>
            {invoice.bankName && <strong style={{ fontSize: 14 }}>{invoice.bankName}</strong>}
            {invoice.accountHolder && <span style={{ fontSize: 12, color: "var(--muted)" }}>{invoice.accountHolder}</span>}
            {invoice.iban && (
              <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12.5, letterSpacing: "0.06em", direction: "ltr", textAlign: "start", overflowWrap: "anywhere" }}>
                {invoice.iban}
              </span>
            )}
          </div>
        ) : (
          <span style={{ fontSize: 13, color: "var(--muted)" }}>لم يُحدَّد حساب دفع لهذه الفاتورة بعد.</span>
        )}
      </div>

      {(invoice.notesAr || invoice.thankYouAr) && (
        <div style={{ display: "grid", gap: 4 }}>
          {invoice.notesAr && <p style={{ fontSize: 12.5, color: "var(--muted)", whiteSpace: "pre-wrap" }}>{invoice.notesAr}</p>}
          {invoice.thankYouAr && <p style={{ fontSize: 12.5 }}>{invoice.thankYouAr}</p>}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10, paddingTop: 6 }}>
        <div style={{ display: "grid", gap: 3 }}>
          <span style={{ fontSize: 11, color: "var(--muted)" }}>المُصدر</span>
          <strong style={{ fontSize: 13 }}>سليمان · Solimanx.com</strong>
          <span style={{ fontSize: 11, color: "var(--muted)" }}>وثيقة إلكترونية صادرة من لوحة سليمان.</span>
        </div>
        <InvoiceStamp number={invoice.number} date={arabicDate(invoice.issueDate)} />
      </div>
    </article>
  );
}

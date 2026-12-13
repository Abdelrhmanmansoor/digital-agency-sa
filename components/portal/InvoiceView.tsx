import type { Invoice } from "@/lib/portal/types";
import { invoiceStatus } from "@/lib/portal/labels";

function formatDate(value: string | undefined, locale: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatMoney(amount: number, currency: string): string {
  return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

/* One invoice layout used by the client's dashboard and by the public link,
   so what he sends a client and what the client sees never drift apart. */
export default function InvoiceView({
  invoice,
  clientName,
  clientEmail,
  locale = "ar",
}: {
  invoice: Invoice;
  clientName: string;
  clientEmail: string;
  locale?: string;
}) {
  const status = invoiceStatus(invoice.status, locale);
  const paymentNote =
    process.env.PORTAL_PAYMENT_INSTRUCTIONS ||
    "بيانات التحويل بتوصلك في رسالة منفصلة. لو حوّلت خلاص، ابعت صورة التحويل على واتساب وأنا أسجلها.";

  return (
    <div
      style={{
        background: "#ffffff",
        color: "#22201c",
        borderRadius: 16,
        padding: "34px 30px",
        maxWidth: 720,
        margin: "0 auto",
        border: "1px solid #e7e2d6",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1 }}>
            سليمان <span style={{ color: "#C8A962" }}>|</span> Solimanx
          </div>
          <div style={{ fontSize: 12, color: "#8b8578", marginTop: 4 }}>
            تصميم وتطوير متاجر سلة وزد
          </div>
        </div>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 13, color: "#8b8578" }}>فاتورة</div>
          <div style={{ fontSize: 18, fontWeight: 700, whiteSpace: "nowrap" }}>{invoice.number}</div>
          <div style={{ fontSize: 12, color: status === "paid" ? "#2f8f5b" : "#b3711f", marginTop: 4 }}>
            {status}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          margin: "26px 0",
          paddingTop: 20,
          borderTop: "1px solid #eee9dd",
        }}
      >
        <div>
          <div style={{ fontSize: 11, color: "#8b8578", marginBottom: 4 }}>إلى</div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{clientName}</div>
          <div style={{ fontSize: 12, color: "#6a675f" }}>{clientEmail}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "#8b8578", marginBottom: 4 }}>تاريخ الإصدار</div>
          <div style={{ fontSize: 13 }}>{formatDate(invoice.issueDate, locale)}</div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: "#8b8578", marginBottom: 4 }}>تاريخ الاستحقاق</div>
          <div style={{ fontSize: 13 }}>{formatDate(invoice.dueDate, locale)}</div>
        </div>
      </div>

      <div style={{ marginTop: 22, borderTop: "1px solid #eee9dd" }}>
        {invoice.items.map((item, index) => (
          <div
            key={`${item.description}-${index}`}
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "space-between",
              alignItems: "flex-start",
              padding: "13px 0",
              borderBottom: "1px solid #f1ece0",
              fontSize: 13,
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ lineHeight: 1.7 }}>{item.description}</div>
              <div style={{ fontSize: 11, color: "#a49e90", marginTop: 4 }}>
                {item.qty} × {formatMoney(item.unitPrice, invoice.currency)}
              </div>
            </div>
            <div style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
              {formatMoney(item.qty * item.unitPrice, invoice.currency)}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 18, marginInlineStart: "auto", maxWidth: 280, fontSize: 13 }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}>
          <span style={{ color: "#8b8578" }}>المجموع</span>
          <span>{formatMoney(invoice.subtotal, invoice.currency)}</span>
        </div>
        {invoice.taxAmount > 0 ? (
          <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 0" }}>
            <span style={{ color: "#8b8578" }}>الضريبة ({Math.round(invoice.taxRate * 100)}%)</span>
            <span>{formatMoney(invoice.taxAmount, invoice.currency)}</span>
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "10px 0 0",
            marginTop: 6,
            borderTop: "1px solid #eee9dd",
            fontWeight: 700,
            fontSize: 15,
          }}
        >
          <span>الإجمالي</span>
          <span>{formatMoney(invoice.total, invoice.currency)}</span>
        </div>
      </div>

      {invoice.status !== "paid" && invoice.status !== "cancelled" ? (
        <div
          style={{
            marginTop: 26,
            background: "#faf7ef",
            border: "1px solid #ece3cd",
            borderRadius: 10,
            padding: "14px 16px",
            fontSize: 12,
            lineHeight: 1.9,
            color: "#6a675f",
          }}
        >
          {paymentNote}
        </div>
      ) : null}

      {invoice.status === "paid" ? (
        <div style={{ marginTop: 24, fontSize: 13, color: "#2f8f5b", fontWeight: 600 }}>
          تم السداد {invoice.paidAt ? `— ${formatDate(invoice.paidAt, locale)}` : ""}. شكراً لك.
        </div>
      ) : null}

      <div style={{ marginTop: 30, fontSize: 11, color: "#a49e90", textAlign: "center", lineHeight: 1.9 }}>
        سليمان اكس — القاهرة الجديدة، التجمع الخامس، شارع التسعين الشمالي
        <br />
        solimanx.com
      </div>
    </div>
  );
}

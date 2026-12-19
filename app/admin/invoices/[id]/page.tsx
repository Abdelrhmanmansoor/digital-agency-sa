import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { invoicesDB } from "@/lib/db";
import { Desk, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import InvoiceDocument from "@/components/admin/InvoiceDocument";
import InvoiceActions from "@/components/admin/InvoiceActions";
import { dueLabel, money, moneyWithCurrency, remainingOf, stateLabel, stateOf } from "@/lib/invoice-view";

const TONE: Record<string, { bg: string; fg: string }> = {
  draft: { bg: "#efece4", fg: "#5d5a52" },
  sent: { bg: "#eaf1f7", fg: "#1f4f7a" },
  partial: { bg: "#fdf2d8", fg: "#7a5a05" },
  paid: { bg: "#e8f3ea", fg: "#1f5b3a" },
  overdue: { bg: "#fbe9e5", fg: "#8a2f1d" },
  cancelled: { bg: "#f0eeea", fg: "#6b675f" },
};

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const { id } = await params;
  const invoice = await invoicesDB.getById(id);
  if (!invoice) notFound();

  const state = stateOf(invoice);
  const tone = TONE[state] ?? TONE.draft;
  const remaining = remainingOf(invoice);
  const paid = Math.max(0, (Number(invoice.total) || 0) - remaining);

  return (
    <Desk active="/admin/invoices" section="الفواتير" title={invoice.clientName || "فاتورة"} subtitle={invoice.number}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Link href="/admin/invoices" prefetch={false} className={styles.link}>
          <Icon name="back" />
          كل الفواتير
        </Link>
        <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: tone.bg, color: tone.fg }}>
          {stateLabel(state)}
        </span>
      </div>

      <section className={styles.panel} style={{ gap: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, alignItems: "baseline" }}>
          <div style={{ display: "grid", gap: 2 }}>
            <span style={{ fontSize: 11, color: "var(--muted)" }}>{state === "paid" ? "الإجمالي المدفوع" : "المتبقي على العميل"}</span>
            <strong style={{ fontSize: 27, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
              {money(state === "paid" ? invoice.total : remaining)}{" "}
              <span style={{ fontSize: 14, fontWeight: 600, color: "var(--muted)" }}>ر.س</span>
            </strong>
          </div>
          <div style={{ display: "grid", justifyItems: "end", gap: 2, textAlign: "end" }}>
            <span style={{ fontSize: 11, color: "var(--muted)" }}>{dueLabel(invoice)}</span>
            <span style={{ fontSize: 12.5, fontFamily: "'Space Mono', monospace", direction: "ltr" }}>{invoice.number}</span>
          </div>
        </div>

        {state === "partial" && (
          <p style={{ fontSize: 12.5, color: "var(--muted)" }}>
            حُصّل {moneyWithCurrency(paid, invoice.currency)} من أصل {moneyWithCurrency(invoice.total, invoice.currency)}.
          </p>
        )}

        <InvoiceActions invoice={invoice} />
      </section>

      <InvoiceDocument invoice={invoice} />

      <p className={styles.muted} style={{ fontSize: 11.5 }}>
        هذه المعاينة هي ما يراه العميل على الرابط الخاص. الحالة والملخّص أعلاه لك وحدك.
      </p>
    </Desk>
  );
}

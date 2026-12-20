import Link from "next/link";
import { redirect } from "next/navigation";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { invoices } from "@/lib/portal/store";
import { invoiceStatus } from "@/lib/portal/labels";

export const metadata = { robots: { index: false, follow: false } };

function formatDate(value: string, locale: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function InvoicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const actor = await requireActor();
  if (!actor) redirect(`/${locale}/portal/login`);
  if (actor.role === "admin") redirect("/admin/portal");

  if (!kvConfigured()) {
    return <p style={{ color: "#cfcabd" }}>قاعدة البيانات لسه مش متوصلة.</p>;
  }

  const list = await invoices.listByClient(actor.sub);
  const open = list.filter((invoice) => invoice.status !== "paid" && invoice.status !== "cancelled");
  const openTotal = open.reduce((sum, invoice) => sum + invoice.total, 0);

  return (
    <div>
      <h1 style={{ color: "#FAFAF7", fontSize: 24, margin: "0 0 6px" }}>الفواتير</h1>
      <p style={{ color: "#8b8578", fontSize: 14, margin: "0 0 24px" }}>
        {list.length === 0
          ? "لسه مفيش فواتير."
          : open.length === 0
            ? "كل فواتيرك مسددة."
            : `${open.length} فاتورة مفتوحة بإجمالي ${openTotal.toLocaleString("en-US")} ${
                open[0]?.currency ?? "SAR"
              }.`}
      </p>

      <div style={{ display: "grid", gap: 10 }}>
        {list.map((invoice) => {
          const status = invoiceStatus(invoice.status, locale);
          const paid = invoice.status === "paid";
          return (
            <Link
              key={invoice.id}
              href={`/${locale}/portal/invoices/${invoice.id}`}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 14,
                  background: "#111110",
                  border: "1px solid rgba(250,250,247,0.10)",
                  borderRadius: 12,
                  padding: "16px 18px",
                }}
              >
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{invoice.number}</div>
                  <div style={{ fontSize: 12, color: "#8b8578", marginTop: 4 }}>
                    استحقاق {formatDate(invoice.dueDate, locale)}
                  </div>
                </div>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    {invoice.total.toLocaleString("en-US", { minimumFractionDigits: 2 })} {invoice.currency}
                  </div>
                  <div style={{ fontSize: 12, color: paid ? "#6fbf8b" : "#C8A962", marginTop: 4 }}>
                    {status}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

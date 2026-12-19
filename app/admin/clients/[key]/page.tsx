import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { contractsDB, invoicesDB } from "@/lib/db";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import { basisLabel, buildClients } from "@/lib/clients-view";
import { arabicDate, dueLabel, money, stateLabel, stateOf } from "@/lib/invoice-view";

const CONTRACT_STATE: Record<string, string> = {
  draft: "مسودة", active: "نشط", completed: "مكتمل", terminated: "منتهي",
};

const storeConfigured = Boolean(
  (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN,
);

export default async function ClientPage({ params }: { params: Promise<{ key: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const { key } = await params;
  const decoded = decodeURIComponent(key);

  const [invoices, contracts] = storeConfigured
    ? await Promise.all([invoicesDB.getAll(), contractsDB.getAll()])
    : [[], []];
  const client = buildClients(invoices, contracts).find((entry) => entry.key === decoded);
  if (!client) notFound();

  return (
    <Desk active="/admin/clients" section="العملاء" title={client.name} subtitle={client.company || undefined}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Link href="/admin/clients" prefetch={false} className={styles.link}>
          <Icon name="back" />
          كل العملاء
        </Link>
        {(client.basis !== "single" || client.nameVariants.length > 0) && (
          <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: "#efece4", color: "#5d5a52" }}>
            {basisLabel(client.basis)}
          </span>
        )}
      </div>

      <section className={styles.panel} style={{ gap: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, alignItems: "baseline" }}>
          <div style={{ display: "grid", gap: 2 }}>
            <span style={{ fontSize: 11, color: "var(--muted)" }}>المستحق عليه</span>
            <strong style={{ fontSize: 27, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
              {money(client.outstanding)} <span style={{ fontSize: 14, fontWeight: 600, color: "var(--muted)" }}>ر.س</span>
            </strong>
          </div>
          <div style={{ display: "grid", justifyItems: "end", gap: 2, textAlign: "end" }}>
            {client.overdue > 0 && <span style={{ fontSize: 12, fontWeight: 700, color: "#8a2f1d" }}>متأخر {money(client.overdue)} ر.س</span>}
            <span style={{ fontSize: 11.5, color: "var(--muted)" }}>مدفوع {money(client.paid)} ر.س</span>
          </div>
        </div>

        <dl className={styles.facts}>
          {client.phone && (
            <div>
              <dt>الجوال</dt>
              <dd><a href={`tel:${client.phone.replace(/\s/g, "")}`} style={{ direction: "ltr", display: "inline-block" }}>{client.phone}</a></dd>
            </div>
          )}
          {client.email && (
            <div>
              <dt>البريد</dt>
              <dd><a href={`mailto:${client.email}`} style={{ direction: "ltr", display: "inline-block", overflowWrap: "anywhere" }}>{client.email}</a></dd>
            </div>
          )}
          <div>
            <dt>آخر حركة</dt>
            <dd>{arabicDate(client.lastActivity)}</dd>
          </div>
        </dl>

        {client.nameVariants.length > 0 && (
          <p style={{ fontSize: 11.5, color: "var(--muted)" }}>
            ظهر في سجلات بأسماء: {[client.name, ...client.nameVariants].join(" · ")}. الربط بالبريد أو الجوال لا بالاسم.
          </p>
        )}

        <div className={styles.actions}>
          <Link href="/admin/invoices/new" prefetch={false} className={styles.action}>فاتورة جديدة</Link>
          <Link href="/admin/contracts/new" prefetch={false} className={styles.action}>عقد جديد</Link>
        </div>
      </section>

      <DeskSection title="الفواتير" all="/admin/invoices">
        {client.invoices.length > 0 ? (
          <ul className={styles.list}>
            {client.invoices.map((invoice) => (
              <li key={invoice.id}>
                <Link href={`/admin/invoices/${invoice.id}`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
                  <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12.5, fontWeight: 700, color: "var(--ochre)", direction: "ltr" }}>{invoice.number}</span>
                    <small style={{ fontSize: 11.5 }}>{stateLabel(stateOf(invoice))} · {dueLabel(invoice)}</small>
                  </span>
                  <strong style={{ fontSize: 14.5, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{money(invoice.total)} ر.س</strong>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted} style={{ fontSize: 12.5 }}>لا فواتير لهذا العميل بعد.</p>
        )}
      </DeskSection>

      <DeskSection title="العقود" all="/admin/contracts">
        {client.contracts.length > 0 ? (
          <ul className={styles.list}>
            {client.contracts.map((contract) => (
              <li key={contract.id}>
                <Link href={`/admin/contracts/${contract.id}`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
                  <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
                    <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12.5, fontWeight: 700, color: "var(--ochre)", direction: "ltr" }}>{contract.number}</span>
                    <small style={{ fontSize: 11.5 }} dir="auto">{contract.serviceTitleAr || contract.serviceTitle || "عقد"} · {CONTRACT_STATE[contract.status] ?? contract.status}</small>
                  </span>
                  <strong style={{ fontSize: 14.5, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{money(contract.totalAmount)} ر.س</strong>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted} style={{ fontSize: 12.5 }}>لا عقود لهذا العميل بعد.</p>
        )}
      </DeskSection>
    </Desk>
  );
}

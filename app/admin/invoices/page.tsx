import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { invoicesDB, type Invoice } from "@/lib/db";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import {
  arabicDate,
  dueLabel,
  money,
  currencyLabel,
  remainingOf,
  stateLabel,
  stateOf,
  summarize,
  type InvoiceState,
} from "@/lib/invoice-view";

/* حالة التخزين: الفواتير تُقرأ من نفس مخزن الطلبات. إن لم يكن مضبوطًا في
   البيئة فالقائمة الفارغة كذبة، فنقولها صريحة بدلًا من «لا توجد فواتير». */
const storeConfigured = Boolean(
  (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN,
);

const FILTERS = [
  { key: "all", label: "الكل" },
  { key: "open", label: "مفتوحة" },
  { key: "overdue", label: "متأخرة" },
  { key: "draft", label: "مسودات" },
  { key: "paid", label: "مدفوعة" },
] as const;

const TONE: Record<InvoiceState, { bg: string; fg: string }> = {
  draft: { bg: "#efece4", fg: "#5d5a52" },
  sent: { bg: "#eaf1f7", fg: "#1f4f7a" },
  partial: { bg: "#fdf2d8", fg: "#7a5a05" },
  paid: { bg: "#e8f3ea", fg: "#1f5b3a" },
  overdue: { bg: "#fbe9e5", fg: "#8a2f1d" },
  cancelled: { bg: "#f0eeea", fg: "#6b675f" },
};

function matches(invoice: Invoice, filter: string): boolean {
  const state = stateOf(invoice);
  if (filter === "all") return true;
  if (filter === "open") return state === "sent" || state === "partial" || state === "overdue";
  return state === filter;
}

function InvoiceRow({ invoice }: { invoice: Invoice }) {
  const state = stateOf(invoice);
  const tone = TONE[state];
  const remaining = remainingOf(invoice);
  return (
    <li>
      <Link href={`/admin/invoices/${invoice.id}`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
        <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12.5, fontWeight: 700, color: "var(--ochre)", direction: "ltr" }}>
              {invoice.number}
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 20, background: tone.bg, color: tone.fg }}>
              {stateLabel(state)}
            </span>
          </span>
          <strong style={{ fontSize: 14.5, overflowWrap: "anywhere" }} dir="auto">
            {invoice.clientName || "بلا اسم"}
          </strong>
          <small style={{ fontSize: 11.5 }}>
            {state === "overdue" ? `تأخرت · ${dueLabel(invoice).replace("استحقاق ", "كان الاستحقاق ")}` : dueLabel(invoice)}
          </small>
        </span>
        <span style={{ display: "grid", justifyItems: "end", gap: 3, textAlign: "end" }}>
          <strong style={{ fontSize: 15, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
            {money(invoice.total)} <span style={{ fontSize: 11, color: "var(--muted)" }}>{currencyLabel(invoice.currency)}</span>
          </strong>
          {state === "partial" && (
            <small style={{ fontSize: 11, whiteSpace: "nowrap" }}>متبقٍ {money(remaining)}</small>
          )}
          <Icon name="arrow" />
        </span>
      </Link>
    </li>
  );
}

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const params = await searchParams;
  const filter = FILTERS.some((f) => f.key === params.status) ? (params.status as string) : "open";

  const invoices = storeConfigured ? await invoicesDB.getAll() : [];
  const summary = summarize(invoices);
  const rows = invoices
    .filter((invoice) => matches(invoice, filter))
    .sort((a, b) => {
      /* المتأخرة أولًا ثم الأقرب استحقاقًا: هذا ترتيب ما يحتاج متابعة، لا
         ترتيب ما أُنشئ آخرًا. */
      const order: Record<string, number> = { overdue: 0, sent: 1, partial: 1, draft: 2, paid: 3, cancelled: 4 };
      const byState = (order[stateOf(a)] ?? 9) - (order[stateOf(b)] ?? 9);
      if (byState !== 0) return byState;
      return (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
    });

  return (
    <Desk active="/admin/invoices" title="الفواتير" subtitle="أنشئ فاتورة، أرسلها، واعرف المستحق والمتأخر بنظرة.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>المستحق الآن</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          {money(summary.outstanding)} <span style={{ fontSize: 16, fontWeight: 600 }}>ر.س</span>
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {storeConfigured
            ? summary.overdueCount > 0
              ? `${summary.overdueCount} فاتورة متأخرة بمبلغ ${money(summary.overdueTotal)} ر.س · ${summary.openCount} فاتورة مفتوحة`
              : summary.openCount > 0
                ? `${summary.openCount} فاتورة مفتوحة، ولا شيء متأخر`
                : "لا فواتير مفتوحة الآن"
            : "مخزن الفواتير غير مضبوط في هذه البيئة"}
        </p>
        <div className={styles.actions} style={{ marginTop: 4 }}>
          <Link href="/admin/invoices/new" prefetch={false} className={styles.action} style={{ minHeight: 46, padding: "10px 16px", fontSize: 14.5 }}>
            + فاتورة جديدة
          </Link>
        </div>
      </section>

      {!storeConfigured && (
        <p className={styles.notice} role="status">
          ما قدرنا نقرأ الفواتير الآن لأن مخزن البيانات غير مضبوط. لن تُحفظ فاتورة جديدة قبل ضبطه.
        </p>
      )}

      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }} role="tablist" aria-label="تصفية الفواتير">
        {FILTERS.map((item) => {
          const active = filter === item.key;
          return (
            <Link
              key={item.key}
              href={`/admin/invoices?status=${item.key}`}
              prefetch={false}
              role="tab"
              aria-selected={active}
              style={{
                flex: "none",
                minHeight: 42,
                display: "inline-flex",
                alignItems: "center",
                padding: "0 13px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 700,
                border: `1px solid ${active ? "#e0c17a" : "var(--line)"}`,
                background: active ? "#fcf0c9" : "var(--card)",
                color: active ? "var(--ochre)" : "var(--muted)",
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <DeskSection title={filter === "all" ? "كل الفواتير" : FILTERS.find((f) => f.key === filter)?.label ?? "الفواتير"}>
        {rows.length > 0 ? (
          <ul className={styles.list}>
            {rows.map((invoice) => (
              <InvoiceRow key={invoice.id} invoice={invoice} />
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}>
              <Icon name="bill" />
            </span>
            <h3>{invoices.length === 0 ? "ما فيه فواتير بعد" : "ما فيه فواتير في هذا التصنيف"}</h3>
            <p>
              {invoices.length === 0
                ? "أول فاتورة تُنشأ هنا تأخذ رقمًا في سلسلة S، وتظهر للعميل برابط خاص."
                : "جرّب تصنيفًا آخر، أو أنشئ فاتورة جديدة."}
            </p>
            {invoices.length === 0 && (
              <Link href="/admin/invoices/new" prefetch={false} className={styles.action} style={{ minHeight: 44 }}>
                إنشاء فاتورة
              </Link>
            )}
          </div>
        )}
      </DeskSection>

      {invoices.length > 0 && (
        <p className={styles.muted} style={{ fontSize: 11.5, textAlign: "center" }}>
          آخر تحديث للقائمة: {arabicDate(new Date().toISOString())}
        </p>
      )}
    </Desk>
  );
}

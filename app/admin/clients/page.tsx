import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { contractsDB, invoicesDB } from "@/lib/db";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import { buildClients, matchesQuery } from "@/lib/clients-view";
import { arabicDate, money, round2 } from "@/lib/invoice-view";

const storeConfigured = Boolean(
  (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN,
);

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const { q } = await searchParams;
  const query = (q ?? "").slice(0, 80);

  const [invoices, contracts] = storeConfigured
    ? await Promise.all([invoicesDB.getAll(), contractsDB.getAll()])
    : [[], []];

  const clients = buildClients(invoices, contracts);
  const visible = clients.filter((client) => matchesQuery(client, query));
  const outstanding = round2(clients.reduce((sum, client) => sum + client.outstanding, 0));
  const overdue = round2(clients.reduce((sum, client) => sum + client.overdue, 0));
  const withOverdue = clients.filter((client) => client.overdue > 0).length;

  return (
    <Desk active="/admin/clients" title="العملاء" subtitle="كل عميل في سطر: كم له، وكم عليه، وما المفتوح معه.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>عند العملاء</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          {money(outstanding)} <span style={{ fontSize: 16, fontWeight: 600 }}>ر.س</span>
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {clients.length === 0
            ? "لا عملاء بعد. أول فاتورة أو عقد يُنشئ ملف العميل."
            : [
                clients.length === 1 ? "عميل واحد" : `${clients.length} عملاء`,
                withOverdue === 0
                  ? "ولا شيء متأخر"
                  : withOverdue === 1
                    ? `وعميل واحد عليه متأخر بمبلغ ${money(overdue)} ر.س`
                    : `${withOverdue} عليهم متأخر بمبلغ ${money(overdue)} ر.س`,
              ].join(" · ")}
        </p>
      </section>

      {!storeConfigured && (
        <p className={styles.notice} role="status">ما قدرنا نقرأ الفواتير والعقود الآن لأن المخزن غير مضبوط.</p>
      )}

      <form action="/admin/clients" method="get" style={{ display: "flex", gap: 8 }}>
        <input
          name="q"
          defaultValue={query}
          placeholder="ابحث باسم العميل أو الجوال أو البريد"
          style={{
            flex: 1, minWidth: 0, minHeight: 46, padding: "10px 12px", fontSize: 15, fontFamily: "inherit",
            color: "var(--ink)", background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10,
          }}
        />
        <button
          type="submit"
          style={{ minHeight: 46, padding: "0 14px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--card)", fontFamily: "inherit", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}
        >
          بحث
        </button>
      </form>

      <DeskSection title={query ? `نتائج «${query}»` : "كل العملاء"}>
        {visible.length > 0 ? (
          <ul className={styles.list}>
            {visible.map((client) => (
              <li key={client.key}>
                <Link href={`/admin/clients/${encodeURIComponent(client.key)}`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
                  <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
                    <strong style={{ fontSize: 14.5, overflowWrap: "anywhere" }} dir="auto">{client.name}</strong>
                    {client.company && <small style={{ fontSize: 11.5 }} dir="auto">{client.company}</small>}
                    <small style={{ fontSize: 11 }}>
                      {client.invoices.length} فاتورة · {client.contracts.length} عقد
                      {client.nameVariants.length > 0 ? " · أسماء مختلفة في السجلات" : ""}
                    </small>
                  </span>
                  <span style={{ display: "grid", justifyItems: "end", gap: 3, textAlign: "end" }}>
                    {client.outstanding > 0 ? (
                      <strong style={{ fontSize: 15, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                        {money(client.outstanding)} <span style={{ fontSize: 11, color: "var(--muted)" }}>ر.س</span>
                      </strong>
                    ) : (
                      <span style={{ fontSize: 12.5, color: "var(--muted)" }}>لا مستحق</span>
                    )}
                    {client.overdue > 0 && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: "#8a2f1d" }}>متأخر {money(client.overdue)}</span>
                    )}
                    <Icon name="arrow" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}><Icon name="person" /></span>
            <h3>{query ? "ما فيه عميل بهذا البحث" : "ما فيه عملاء بعد"}</h3>
            <p>{query ? "جرّب اسمًا آخر أو جزءًا من الجوال." : "أنشئ فاتورة أو عقدًا وسيظهر العميل هنا تلقائيًا."}</p>
            {!query && (
              <Link href="/admin/invoices/new" prefetch={false} className={styles.action} style={{ minHeight: 44 }}>إنشاء فاتورة</Link>
            )}
          </div>
        )}
      </DeskSection>

      {clients.length > 0 && (
        <p className={styles.muted} style={{ fontSize: 11.5, textAlign: "center" }}>
          يُجمع العميل ببريد أو جوال متطابق تمامًا فقط، لا بالاسم. آخر تحديث {arabicDate(new Date().toISOString())}.
        </p>
      )}
    </Desk>
  );
}

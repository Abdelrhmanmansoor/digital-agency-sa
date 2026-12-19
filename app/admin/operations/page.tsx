import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { readInbox } from "@/lib/admin-inbox";
import { clientOrdersDB } from "@/lib/client-db";
import { contractsDB, invoicesDB } from "@/lib/db";
import { readServices } from "@/lib/services-store";
import { ActionTile, Desk, DeskSection, Icon } from "@/components/admin/Desk";
import { DeskSignOut } from "@/components/admin/DeskSignOut";
import styles from "@/components/admin/Desk.module.css";
import { money, summarize } from "@/lib/invoice-view";
import { OPEN_ORDER_STATUSES } from "@/lib/orders-view";

const storeConfigured = Boolean(
  (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN,
);

/* آخر يوم تنفيذ للعقد = تاريخ البدء + أيام التنفيذ، بتوقيت الرياض. */
function deliveryEnd(startDate?: string, deliveryDays?: number): number {
  const start = Date.parse(`${(startDate || "").slice(0, 10)}T00:00:00+03:00`);
  const days = Number(deliveryDays) || 0;
  return Number.isFinite(start) ? start + days * 86_400_000 + 86_399_000 : Number.POSITIVE_INFINITY;
}

/* صف واحد في «ما يحتاج انتباهك»: رقم، ماذا يعني، وإلى أين يذهب. */
function AttentionRow({ href, icon, label, detail }: { href: string; icon: "mail" | "bill" | "file" | "board"; label: string; detail: string }) {
  return (
    <li>
      <Link href={href} prefetch={false} className={styles.row}>
        <span className={styles.icon}><Icon name={icon} /></span>
        <span style={{ minWidth: 0 }}>
          <strong style={{ fontSize: 14.5 }}>{label}</strong>
          <small>{detail}</small>
        </span>
        <Icon name="arrow" />
      </Link>
    </li>
  );
}

export default async function OperationsPage() {
  if (!(await getSession())) redirect("/admin");

  const [inbox, invoices, contracts, orders, services] = await Promise.all([
    readInbox(),
    storeConfigured ? invoicesDB.getAll() : Promise.resolve([]),
    storeConfigured ? contractsDB.getAll() : Promise.resolve([]),
    storeConfigured ? clientOrdersDB.getAll() : Promise.resolve([]),
    readServices(),
  ]);
  const servicesCount = services.length;

  const newLeads = inbox.ok ? inbox.leads.filter((lead) => lead.status === "new").length : 0;
  const summary = summarize(invoices);
  const endingSoon = contracts.filter(
    (contract) => contract.status === "active" && deliveryEnd(contract.startDate, contract.deliveryDays) - Date.now() < 7 * 86_400_000,
  ).length;
  const openOrders = orders.filter((order) => OPEN_ORDER_STATUSES.includes(order.status)).length;

  const attention = [
    newLeads > 0
      ? { href: "/admin/messages", icon: "mail" as const, label: newLeads === 1 ? "طلب جديد من الموقع" : `${newLeads} طلبات جديدة من الموقع`, detail: "لم تُقرأ بعد. ابدأ بها." }
      : null,
    summary.overdueCount > 0
      ? {
          href: "/admin/invoices?status=overdue",
          icon: "bill" as const,
          label: summary.overdueCount === 1 ? "فاتورة متأخرة" : `${summary.overdueCount} فواتير متأخرة`,
          detail: `بمبلغ ${money(summary.overdueTotal)} ر.س لم تُحصّل بعد.`,
        }
      : null,
    endingSoon > 0
      ? {
          href: "/admin/contracts?status=active",
          icon: "file" as const,
          label: endingSoon === 1 ? "عقد ينتهي تنفيذه خلال أسبوع" : `${endingSoon} عقود تنتهي خلال أسبوع`,
          detail: "راجع التسليم أو مدّد المدة قبل أن يتأخر.",
        }
      : null,
    openOrders > 0
      ? {
          href: "/admin/orders",
          icon: "board" as const,
          label: openOrders === 1 ? "طلب عميل مفتوح" : `${openOrders} طلبات عملاء مفتوحة`,
          detail: "بانتظار شغلك أو مراجعة العميل.",
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <Desk active="/admin/operations" title="مركز العمليات" subtitle="كل ما في اللوحة، وأرقامه، في مكان واحد.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>اليوم</p>
        <h2 style={{ fontSize: 26 }}>
          {attention.length === 0 ? "ما فيه شيء معلّق" : attention.length === 1 ? "شيء واحد يحتاجك" : attention.length === 2 ? "شيئان يحتاجانك" : `${attention.length} أمور تحتاجك`}
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {attention.length === 0
            ? "الطلبات مقروءة، الفواتير ما تأخرت، والعقود ماشية."
            : "ابدأ من الأعلى: كل صف ينقلك إلى مكانه."}
        </p>
      </section>

      {!storeConfigured && (
        <p className={styles.notice} role="status">
          ما قدرنا نقرأ كل الأرقام الآن لأن مخزن البيانات غير مضبوط. الأقسام تعمل، لكن الأعداد قد تكون ناقصة.
        </p>
      )}

      <DeskSection title="ما يحتاج انتباهك">
        {attention.length > 0 ? (
          <ul className={styles.list}>
            {attention.map((item) => (
              <AttentionRow key={item.href + item.label} href={item.href} icon={item.icon} label={item.label} detail={item.detail} />
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}><Icon name="grid" /></span>
            <h3>كل شيء تحت السيطرة</h3>
            <p>لا طلبات جديدة، ولا فاتورة متأخرة، ولا عقد قارب على الانتهاء.</p>
          </div>
        )}
      </DeskSection>

      <DeskSection title="الأقسام">
        <div className={styles.cards}>
          <ActionTile icon="mail" title="صندوق الطلبات" subtitle="طلبات نموذج التواصل" href="/admin/messages" />
          <ActionTile icon="board" title="طلبات العملاء" subtitle="الطلبات الواردة من لوحة العميل" href="/admin/orders" />
          <ActionTile icon="bill" title="الفواتير" subtitle={`${money(summary.outstanding)} ر.س مستحقة`} href="/admin/invoices" />
          <ActionTile icon="file" title="العقود" subtitle={contracts.length > 0 ? `${contracts.length} عقد` : "أنشئ عقدًا جديدًا"} href="/admin/contracts" />
          <ActionTile icon="person" title="العملاء" subtitle="كم له وكم عليه" href="/admin/clients" />
          <ActionTile icon="web" title="المقالات" subtitle="محتوى الموقع" href="/admin/articles" />
          <ActionTile icon="grid" title="نماذج الأعمال" subtitle="أعمال الموقع المعروضة" href="/admin/portfolio" />
          <ActionTile icon="home" title="الإعدادات" subtitle="إعدادات الإدارة" href="/admin/settings" />
        </div>
      </DeskSection>

      <DeskSignOut />
    </Desk>
  );
}

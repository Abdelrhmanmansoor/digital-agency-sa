import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { clientOrdersDB, type OrderStatus, type ServiceOrder } from "@/lib/client-db";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import { arabicDate } from "@/lib/invoice-view";
import { OPEN_ORDER_STATUSES, ORDER_STATUS_LABELS, ORDER_STATUS_TONE } from "@/lib/orders-view";

const storeConfigured = Boolean(
  (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN,
);

const FILTERS: { key: "all" | OrderStatus; label: string }[] = [
  { key: "all", label: "الكل" },
  { key: "pending", label: "بانتظار البدء" },
  { key: "in_progress", label: "قيد التنفيذ" },
  { key: "review", label: "في المراجعة" },
  { key: "delivered", label: "تم التسليم" },
  { key: "completed", label: "مكتمل" },
  { key: "cancelled", label: "ملغى" },
];

function OrderRow({ order }: { order: ServiceOrder }) {
  const tone = ORDER_STATUS_TONE[order.status] ?? ORDER_STATUS_TONE.pending;
  const files = order.deliveredFiles?.length ?? 0;
  return (
    <li>
      <Link href={`/admin/orders/${order.id}`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
        <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 20, background: tone.bg, color: tone.fg }}>
              {ORDER_STATUS_LABELS[order.status] ?? order.status}
            </span>
            {files > 0 && <small style={{ fontSize: 10.5 }}>{files} ملف مسلّم</small>}
          </span>
          <strong style={{ fontSize: 14.5, overflowWrap: "anywhere" }} dir="auto">
            {order.title || order.serviceNameAr}
          </strong>
          <small style={{ fontSize: 11.5 }} dir="auto">
            {order.userName || "بلا اسم"}
            {order.serviceNameAr ? ` · ${order.serviceNameAr}` : ""}
          </small>
        </span>
        <span style={{ display: "grid", justifyItems: "end", gap: 3, textAlign: "end" }}>
          <small style={{ fontSize: 11, whiteSpace: "nowrap" }}>{arabicDate(order.createdAt)}</small>
          <Icon name="arrow" />
        </span>
      </Link>
    </li>
  );
}

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const params = await searchParams;
  const filter = FILTERS.some((f) => f.key === params.status) ? (params.status as string) : "all";

  const orders = storeConfigured ? await clientOrdersDB.getAll() : [];
  const open = orders.filter((o) => OPEN_ORDER_STATUSES.includes(o.status));
  const waiting = orders.filter((o) => o.status === "pending").length;
  const running = orders.filter((o) => o.status === "in_progress").length;
  const reviewing = orders.filter((o) => o.status === "review").length;

  const rows = orders
    .filter((o) => filter === "all" || o.status === filter)
    .sort((a, b) => {
      /* ما يحتاج شغلًا أولًا، ثم الأحدث. */
      const order: Record<OrderStatus, number> = { pending: 0, in_progress: 1, review: 2, delivered: 3, completed: 4, cancelled: 5 };
      const byStatus = (order[a.status] ?? 9) - (order[b.status] ?? 9);
      if (byStatus !== 0) return byStatus;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  /* أعداد عربية كما تُقرأ: «واحد بانتظار البدء» لا «1 بانتظار البدء». */
  const countWord = (n: number, tail: string) => (n === 1 ? `واحد ${tail}` : n === 2 ? `اثنان ${tail}` : `${n} ${tail}`);
  const parts = [
    waiting > 0 ? countWord(waiting, "بانتظار البدء") : "",
    running > 0 ? countWord(running, "قيد التنفيذ") : "",
    reviewing > 0 ? countWord(reviewing, "في المراجعة") : "",
  ].filter(Boolean);

  /* المثنى له صيغته: «طلبان مفتوحان»، لا «2 طلب مفتوح». */
  const openHeadline =
    open.length === 1 ? (
      "طلب واحد مفتوح"
    ) : open.length === 2 ? (
      "طلبان مفتوحان"
    ) : (
      <>
        {open.length} <span style={{ fontSize: 16, fontWeight: 600 }}>{open.length <= 10 ? "طلبات مفتوحة" : "طلبًا مفتوحًا"}</span>
      </>
    );

  return (
    <Desk active="/admin/orders" section="طلبات العملاء" title="طلبات العملاء" subtitle="طلبات الخدمات الواردة من لوحة العميل: ما يحتاج شغلك اليوم.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>طلبات تحتاج شغلك</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>{openHeadline}</h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {!storeConfigured
            ? "مخزن الطلبات غير مضبوط في هذه البيئة"
            : orders.length === 0
              ? "لا طلبات من العملاء بعد. الطلب يظهر هنا أول ما يرسله العميل من لوحته."
              : parts.length > 0
                ? parts.join(" · ")
                : "كل الطلبات مكتملة أو ملغاة، ما فيه شيء معلّق"}
        </p>
      </section>

      {!storeConfigured && (
        <p className={styles.notice} role="status">
          ما قدرنا نقرأ الطلبات الآن لأن مخزن البيانات غير مضبوط. لن يُحفظ تغيير قبل ضبطه.
        </p>
      )}

      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }} role="tablist" aria-label="تصفية الطلبات">
        {FILTERS.map((item) => {
          const isActive = filter === item.key;
          return (
            <Link
              key={item.key}
              href={`/admin/orders?status=${item.key}`}
              prefetch={false}
              role="tab"
              aria-selected={isActive}
              style={{
                flex: "none",
                minHeight: 42,
                display: "inline-flex",
                alignItems: "center",
                padding: "0 13px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 700,
                border: `1px solid ${isActive ? "#e0c17a" : "var(--line)"}`,
                background: isActive ? "#fcf0c9" : "var(--card)",
                color: isActive ? "var(--ochre)" : "var(--muted)",
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <DeskSection title={filter === "all" ? "كل الطلبات" : FILTERS.find((f) => f.key === filter)?.label ?? "الطلبات"}>
        {rows.length > 0 ? (
          <ul className={styles.list}>
            {rows.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}>
              <Icon name="board" />
            </span>
            <h3>{orders.length === 0 ? "ما فيه طلبات بعد" : "ما فيه طلبات في هذا التصنيف"}</h3>
            <p>{orders.length === 0 ? "الطلب يصل من لوحة العميل، ويظهر لك هنا مع تفاصيله وملفاته." : "جرّب تصنيفًا آخر."}</p>
          </div>
        )}
      </DeskSection>

      {orders.length > 0 && (
        <p className={styles.muted} style={{ fontSize: 11.5, textAlign: "center" }}>
          أي تغيير في الحالة يظهر للعميل في لوحته ويُسجَّل في سجل الطلب. الحذف من صفحة الطلب.
        </p>
      )}
    </Desk>
  );
}

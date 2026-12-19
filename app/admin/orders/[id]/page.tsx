import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { clientOrdersDB } from "@/lib/client-db";
import { Desk, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import OrderEditor from "@/components/admin/OrderEditor";
import OrderDeleteButton from "@/components/admin/OrderDeleteButton";
import { arabicDate } from "@/lib/invoice-view";
import { ORDER_FILE_TYPE_LABELS, ORDER_STATUS_LABELS, ORDER_STATUS_TONE } from "@/lib/orders-view";

function Field({ label, value }: { label: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt>{label}</dt>
      <dd className={styles.userText} dir="auto">{value}</dd>
    </div>
  );
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const { id } = await params;
  const order = await clientOrdersDB.getById(id);
  if (!order) notFound();

  const tone = ORDER_STATUS_TONE[order.status] ?? ORDER_STATUS_TONE.pending;
  const files = order.deliveredFiles ?? [];
  const history = [...(order.statusHistory ?? [])].reverse();

  return (
    <Desk active="/admin/orders" section="طلبات العملاء" title={order.title || order.serviceNameAr || "طلب"} subtitle={`${order.userName || "بلا اسم"} · ${order.serviceNameAr || ""}`.replace(/ · $/, "")}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", justifyContent: "space-between" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Link href="/admin/orders" prefetch={false} className={styles.link}>
            <Icon name="back" />
            كل الطلبات
          </Link>
          <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: tone.bg, color: tone.fg }}>
            {ORDER_STATUS_LABELS[order.status] ?? order.status}
          </span>
          <small>{arabicDate(order.createdAt)}</small>
        </span>
        <OrderDeleteButton id={order.id} title={order.title || order.serviceNameAr || "طلب"} />
      </div>

      <section className={styles.panel}>
        <h2 style={{ fontSize: 18 }}>تفاصيل الطلب</h2>
        <dl className={styles.facts}>
          <Field label="العميل" value={order.userName} />
          <Field label="البريد" value={order.userEmail} />
          <Field label="الخدمة" value={order.serviceNameAr} />
          <Field label="الوصف" value={order.description} />
          <Field label="المتطلبات" value={order.requirements} />
          <Field label="روابط مرجعية" value={order.referenceLinks} />
          <Field label="الميزانية" value={order.budget} />
        </dl>
      </section>

      <OrderEditor order={order} />

      <section className={styles.panel}>
        <h2 style={{ fontSize: 18 }}>الملفات المسلّمة</h2>
        {files.length > 0 ? (
          <ul className={styles.list}>
            {files.map((file) => (
              <li key={file.id}>
                <a href={file.url} target="_blank" rel="noopener noreferrer" className={styles.row} style={{ gridTemplateColumns: "34px minmax(0,1fr) auto" }}>
                  <span className={styles.icon}><Icon name="file" /></span>
                  <span style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: 14 }} dir="auto">{file.name}</strong>
                    <small>{ORDER_FILE_TYPE_LABELS[file.type] ?? "ملف"} · {arabicDate(file.addedAt)}</small>
                  </span>
                  <Icon name="arrow" />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted} style={{ fontSize: 13 }}>ما فيه ملفات مسلّمة بعد. أول ملف تضيفه يظهر هنا وفي لوحة العميل.</p>
        )}
      </section>

      {history.length > 0 && (
        <section className={styles.panel}>
          <h2 style={{ fontSize: 18 }}>سجل الحالة</h2>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 }}>
            {history.map((entry, index) => (
              <li key={`${entry.changedAt}-${index}`} style={{ display: "flex", gap: 8, alignItems: "baseline", justifyContent: "space-between", borderTop: index === 0 ? "none" : "1px solid var(--line)", paddingTop: index === 0 ? 0 : 8 }}>
                <strong style={{ fontSize: 13.5 }}>{ORDER_STATUS_LABELS[entry.status] ?? entry.status}</strong>
                <small style={{ fontSize: 11.5, whiteSpace: "nowrap" }}>{arabicDate(entry.changedAt)}</small>
              </li>
            ))}
          </ul>
        </section>
      )}

    </Desk>
  );
}

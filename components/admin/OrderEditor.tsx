"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/admin/Desk.module.css";
import { ORDER_FILE_TYPE_LABELS, ORDER_STATUS_LABELS } from "@/lib/orders-view";
import type { OrderStatus, ServiceOrder } from "@/lib/client-db";

/* محرّر الطلب: تغيير الحالة، ملاحظة تظهر للعميل، وإضافة ملف مسلّم.
   كل حفظ يمرّ بالـ API نفسه الذي تستخدمه اللوحة القديمة، ثم نحدّث الصفحة
   من الخادم حتى لا نعرض حالة في المتصفح لم تُكتب فعلًا. */

const STATUSES: OrderStatus[] = ["pending", "in_progress", "review", "delivered", "completed", "cancelled"];

const field: React.CSSProperties = {
  width: "100%",
  minHeight: 46,
  padding: "10px 12px",
  fontSize: 15,
  fontFamily: "inherit",
  color: "var(--ink)",
  background: "var(--card)",
  border: "1px solid var(--line)",
  borderRadius: 10,
};

const label: React.CSSProperties = { fontSize: 12, fontWeight: 700, color: "var(--muted)" };

export default function OrderEditor({ order }: { order: ServiceOrder }) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [notes, setNotes] = useState(order.adminNotes ?? "");
  const [fileName, setFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileType, setFileType] = useState("design");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const dirty = status !== order.status || notes !== (order.adminNotes ?? "") || Boolean(fileName && fileUrl);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const body: Record<string, unknown> = { status, adminNotes: notes };
      if (fileName && fileUrl) body.newFile = { name: fileName, url: fileUrl, type: fileType };
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(order.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage({ kind: "error", text: data.error || "ما قدرنا نحفظ. جرّب مرة ثانية." });
        return;
      }
      setFileName("");
      setFileUrl("");
      setMessage({ kind: "ok", text: "انحفظ، والعميل يشوف التحديث في لوحته." });
      router.refresh();
    } catch {
      setMessage({ kind: "error", text: "ما وصل الطلب للخادم. تأكد من الاتصال وجرّب." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={styles.panel} style={{ gap: 14 }}>
      <div style={{ display: "grid", gap: 6 }}>
        <label style={label} htmlFor="order-status">حالة الطلب</label>
        <select id="order-status" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)} style={{ ...field, cursor: "pointer" }}>
          {STATUSES.map((value) => (
            <option key={value} value={value}>{ORDER_STATUS_LABELS[value]}</option>
          ))}
        </select>
        <small>الحالة تظهر للعميل فورًا في لوحته، وتُسجَّل في سجل الطلب.</small>
      </div>

      <div style={{ display: "grid", gap: 6 }}>
        <label style={label} htmlFor="order-notes">ملاحظة للعميل</label>
        <textarea
          id="order-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="مثال: التصميم الأول جاهز للمراجعة، أرسل ملاحظاتك قبل الخميس."
          style={{ ...field, minHeight: 96, lineHeight: 1.6, resize: "vertical" }}
        />
      </div>

      <details style={{ borderTop: "1px solid var(--line)", paddingTop: 10 }}>
        <summary style={{ cursor: "pointer", fontSize: 13.5, fontWeight: 700, color: "var(--ochre)", minHeight: 32 }}>
          إضافة ملف مسلّم
        </summary>
        <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
          <input value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="اسم الملف، مثل: تصميم الصفحة الرئيسية" style={field} />
          <input value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} placeholder="رابط الملف (Drive أو Dropbox)" style={{ ...field, direction: "ltr" }} />
          <select value={fileType} onChange={(e) => setFileType(e.target.value)} style={{ ...field, cursor: "pointer" }}>
            {Object.entries(ORDER_FILE_TYPE_LABELS).map(([value, text]) => (
              <option key={value} value={value}>{text}</option>
            ))}
          </select>
          <small>الرابط لازم يبدأ بـ https، ويظهر للعميل في صفحة ملفاته.</small>
        </div>
      </details>

      {message && (
        <p
          role="status"
          style={{
            margin: 0,
            fontSize: 12.5,
            fontWeight: 600,
            color: message.kind === "ok" ? "#1f5b3a" : "#8a2f1d",
          }}
        >
          {message.text}
        </p>
      )}

      <div style={{ display: "flex", gap: 8, paddingTop: 4 }}>
        <button
          type="button"
          onClick={save}
          disabled={saving || !dirty}
          style={{
            flex: 1,
            minHeight: 48,
            borderRadius: 10,
            border: "1px solid #e0c17a",
            background: saving || !dirty ? "#f4ecd2" : "#fcf0c9",
            color: saving || !dirty ? "#9a8a5e" : "var(--ochre)",
            fontFamily: "inherit",
            fontSize: 15,
            fontWeight: 700,
            cursor: saving || !dirty ? "default" : "pointer",
          }}
        >
          {saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}
        </button>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/* حذف طلب من صفحته، بتأكيد صريح: الطلب يذهب مع نصه، ولا يعود. */
export default function LeadDeleteButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const remove = async () => {
    if (!window.confirm(`حذف طلب «${name}»؟ ينحذف نهائيًا مع رسالته.`)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) {
        setError(res.status === 401 ? "انتهت الجلسة. سجّل الدخول من جديد." : "ما قدرنا نحذف الطلب. جرّب مرة ثانية.");
        return;
      }
      router.replace("/admin/messages");
      router.refresh();
    } catch {
      setError("ما وصل الطلب للخادم. تأكد من الاتصال وجرّب.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <span style={{ display: "inline-grid", gap: 4 }}>
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        style={{
          minHeight: 44, padding: "0 14px", borderRadius: 10, border: "1px solid #e3c3b9",
          background: busy ? "#f6ece9" : "#fdf2ef", color: "#8a2f1d", fontFamily: "inherit",
          fontSize: 13.5, fontWeight: 700, cursor: busy ? "default" : "pointer",
        }}
      >
        {busy ? "جارٍ الحذف…" : "حذف الطلب"}
      </button>
      {error && <small role="alert" style={{ color: "#8a2f1d", fontSize: 11.5 }}>{error}</small>}
    </span>
  );
}

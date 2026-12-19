"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "@/components/admin/Desk.module.css";
import { moneyWithCurrency, stateOf, type InvoiceState } from "@/lib/invoice-view";
import type { Invoice } from "@/lib/db";

/* أزرار الفاتورة. لا شيء منها يحرّك مالًا: تغيير الحالة تسجيل لما حدث
   خارج النظام (حوّل العميل أو لم يحوّل)، والرابط نسخٌ لا إرسال. */
export default function InvoiceActions({ invoice }: { invoice: Invoice }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const state: InvoiceState = stateOf(invoice);

  const setStatus = async (status: Invoice["status"]) => {
    setBusy(status);
    setError("");
    try {
      const res = await fetch(`/api/admin/invoices/${invoice.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("failed");
      startTransition(() => router.refresh());
    } catch {
      setError("ما قدرنا نحدّث الحالة. جرّب مرة ثانية.");
    } finally {
      setBusy(null);
    }
  };

  const shareLink = async () => {
    setBusy("share");
    setError("");
    try {
      let publicId = invoice.publicId;
      if (!publicId) {
        const res = await fetch(`/api/admin/invoices/${invoice.id}/share`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "generate" }),
        });
        if (!res.ok) throw new Error("failed");
        const data = await res.json();
        publicId = data.publicId;
      }
      const url = `${window.location.origin}/invoice/${publicId}`;
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        const el = document.createElement("textarea");
        el.value = url;
        document.body.appendChild(el);
        el.select();
        try { document.execCommand("copy"); } catch { /* تجاهل */ }
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
      startTransition(() => router.refresh());
    } catch {
      setError("ما قدرنا ننشئ رابط العميل. جرّب مرة ثانية.");
    } finally {
      setBusy(null);
    }
  };

  const whatsapp = () => {
    const phone = (invoice.clientPhone || "").replace(/\D/g, "");
    const lines = [
      `السلام عليكم ${invoice.clientName || ""}`.trim(),
      "",
      `فاتورة ${invoice.number} بمبلغ ${moneyWithCurrency(invoice.total, invoice.currency)}.`,
      invoice.dueDate ? `تاريخ الاستحقاق ${invoice.dueDate.slice(0, 10)}.` : "",
      invoice.publicId ? `رابط الفاتورة: ${window.location.origin}/invoice/${invoice.publicId}` : "",
    ].filter(Boolean);
    const url = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`
      : `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  };

  const buttonStyle: React.CSSProperties = {
    minHeight: 46,
    padding: "0 14px",
    borderRadius: 10,
    border: "1px solid var(--line)",
    background: "var(--card)",
    color: "var(--ink)",
    fontFamily: "inherit",
    fontSize: 13.5,
    fontWeight: 700,
    cursor: "pointer",
  };

  return (
    <div className={styles.actions} style={{ gap: 8 }}>
      {state === "draft" && (
        <button type="button" onClick={() => setStatus("sent")} disabled={busy !== null || pending} style={{ ...buttonStyle, background: "#fcf0c9", borderColor: "#e0c17a", color: "var(--ochre)" }}>
          {busy === "sent" ? "جارٍ…" : "تعليم كمرسلة"}
        </button>
      )}
      {state !== "paid" && state !== "cancelled" && (
        <button type="button" onClick={() => setStatus("paid")} disabled={busy !== null || pending} style={{ ...buttonStyle, background: "#e8f3ea", borderColor: "#bcd9c4", color: "#1f5b3a" }}>
          {busy === "paid" ? "جارٍ…" : "تعليم كمدفوعة"}
        </button>
      )}
      <button type="button" onClick={shareLink} disabled={busy !== null || pending} style={buttonStyle}>
        {copied ? "تم نسخ الرابط ✓" : busy === "share" ? "جارٍ…" : invoice.publicId ? "نسخ رابط العميل" : "إنشاء رابط العميل"}
      </button>
      <button type="button" onClick={whatsapp} style={buttonStyle}>
        واتساب
      </button>
      <button type="button" onClick={() => window.print()} style={buttonStyle}>
        طباعة / PDF
      </button>
      <Link href={`/admin/invoices/${invoice.id}/edit`} prefetch={false} style={{ ...buttonStyle, display: "inline-flex", alignItems: "center" }}>
        تعديل البنود
      </Link>
      {error && (
        <p role="alert" style={{ width: "100%", margin: 0, fontSize: 12.5, color: "#8a2f1d" }}>
          {error}
        </p>
      )}
      <span style={{ width: "100%", fontSize: 11.5, color: "var(--muted)" }}>
        {invoice.publicId
          ? "الرابط الخاص يعرض الفاتورة للعميل دون كشف بقية اللوحة."
          : "لا رابط خاص بعد؛ إنشاؤه يمنح العميل صفحة فاتورة مستقلة."}
        {" "}لا يُرسل أي شيء من هنا تلقائيًا.
      </span>
    </div>
  );
}

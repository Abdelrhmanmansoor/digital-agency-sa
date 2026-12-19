"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/admin/Desk.module.css";
import type { MaintenanceSettings } from "@/lib/site-settings";

const field: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  fontSize: 15,
  fontFamily: "inherit",
  color: "var(--ink)",
  background: "var(--card)",
  border: "1px solid var(--line)",
  borderRadius: 10,
  lineHeight: 1.7,
  resize: "vertical",
  boxSizing: "border-box",
};

const label: React.CSSProperties = { display: "grid", gap: 6, fontSize: 12.5, fontWeight: 700, color: "var(--muted)" };

export default function MaintenanceControl({
  initial,
  closeGuard,
}: {
  initial: MaintenanceSettings;
  closeGuard?: { active: boolean; noteAr: string };
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [messageAr, setMessageAr] = useState(initial.messageAr);
  const [messageEn, setMessageEn] = useState(initial.messageEn);
  const [busy, setBusy] = useState<"save" | "toggle" | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  /* الفتح متاح دائمًا؛ الإغلاق موقوف حتى يثبت الحفظ على الإنتاج. */
  const closeBlocked = Boolean(closeGuard?.active) && !enabled;

  /* بعد كل حفظ: نعرض الحالة التي كتبها الخادم (هي ما سيقرأه الزائر)، ثم
     نعيد القراءة بعد لحظة ونصحّح إن اختلفت — حتى لا تبقى الشاشة تقول
     «مغلق» والموقع مفتوحًا أو العكس. */
  const reconcile = (written: MaintenanceSettings) => {
    window.setTimeout(async () => {
      try {
        const res = await fetch("/api/admin/settings", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        const fresh = data?.settings?.maintenance as MaintenanceSettings | undefined;
        if (!fresh) return;
        if (fresh.enabled !== written.enabled) {
          setEnabled(fresh.enabled);
          setMessage({ kind: "error", text: fresh.enabled ? "المخزن يقول إن الموقع مغلق الآن." : "المخزن يقول إن الموقع مفتوح الآن." });
        }
        setMessageAr(fresh.messageAr);
        setMessageEn(fresh.messageEn);
      } catch {
        /* لا شيء: الحالة المعروضة هي ما كُتب، وإعادة القراءة تحسين لا شرط. */
      }
    }, 1500);
  };

  const send = async (body: Record<string, unknown>) => {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "ما قدرنا نحفظ. جرّب مرة ثانية.");
    const written = data.settings.maintenance as MaintenanceSettings;
    setEnabled(written.enabled);
    setMessageAr(written.messageAr);
    setMessageEn(written.messageEn);
    reconcile(written);
    return { maintenance: written };
  };

  const saveMessages = async () => {
    setBusy("save");
    setMessage(null);
    try {
      const settings = await send({ messageAr, messageEn });
      setMessage({ kind: "ok", text: "انحفظت الرسالة. تظهر في صفحة الصيانة عند الإغلاق." });
      setEnabled(settings.maintenance.enabled);
      router.refresh();
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "ما قدرنا نحفظ." });
    } finally {
      setBusy(null);
    }
  };

  const toggle = async () => {
    const next = !enabled;
    const confirmText = next
      ? "إغلاق الموقع؟ كل صفحة عامة تعرض صفحة الصيانة برسالتك، ولوحة العميل تتوقف، وخريطة الموقع تبقى كما هي. لوحة الإدارة وروابط الفواتير تبقى تعمل، وتقدر تفتحه بضغطة."
      : "فتح الموقع؟ الصفحات العامة ترجع تظهر للزوار فورًا.";
    if (!window.confirm(confirmText)) return;
    setBusy("toggle");
    setMessage(null);
    try {
      const settings = await send({ enabled: next, messageAr, messageEn });
      setEnabled(settings.maintenance.enabled);
      setMessage({
        kind: "ok",
        text: settings.maintenance.enabled ? "الموقع مغلق الآن. الزوار يشوفون صفحة الصيانة." : "الموقع مفتوح من جديد.",
      });
      router.refresh();
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "ما قدرنا نغيّر الحالة." });
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <section className={styles.panel} style={{ gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <h2 style={{ fontSize: 18 }}>حالة الموقع</h2>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              padding: "4px 11px",
              borderRadius: 999,
              background: enabled ? "#fbe9e5" : "#e8f3ea",
              color: enabled ? "#8a2f1d" : "#1f5b3a",
            }}
          >
            {enabled ? "مغلق · صفحة صيانة" : "مفتوح للزوار"}
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "var(--muted)", lineHeight: 1.7 }}>
          {enabled
            ? "الزوار يشوفون صفحة الصيانة في كل اللغات. لوحة الإدارة وروابط الفواتير الخاصة تعمل كما هي."
            : "كل صفحات الموقع تعمل. الإغلاق يخفيها كلها خلف صفحة صيانة واحدة، ويفتحها بضغطة."}
        </p>
        <button
          type="button"
          onClick={toggle}
          disabled={busy !== null || closeBlocked}
          style={{
            minHeight: 50,
            borderRadius: 10,
            border: `1px solid ${enabled ? "#9fc7ae" : "#e3c3b9"}`,
            background: enabled ? "#e8f3ea" : closeBlocked ? "var(--card)" : "#fdf2ef",
            color: enabled ? "#1f5b3a" : closeBlocked ? "var(--muted)" : "#8a2f1d",
            fontFamily: "inherit",
            fontSize: 15,
            fontWeight: 700,
            cursor: busy || closeBlocked ? "default" : "pointer",
          }}
        >
          {busy === "toggle" ? "جارٍ التنفيذ…" : enabled ? "فتح الموقع الآن" : closeBlocked ? "إغلاق الموقع (قريبًا)" : "إغلاق الموقع"}
        </button>
        {closeBlocked && (
          <p style={{ margin: 0, fontSize: 13, color: "var(--muted)", lineHeight: 1.7 }}>
            {closeGuard?.noteAr}
          </p>
        )}
      </section>

      <section className={styles.panel} style={{ gap: 12 }}>
        <h2 style={{ fontSize: 18 }}>رسالة الصيانة</h2>
        <small>تظهر للزائر بدل محتوى الموقع. اكتبها بلطف وقصرها: سطر أو سطران.</small>
        <label style={label}>
          بالعربي
          <textarea value={messageAr} onChange={(e) => setMessageAr(e.target.value)} maxLength={400} style={{ ...field, minHeight: 92 }} />
          <small>{messageAr.length}/400</small>
        </label>
        <label style={label} dir="ltr">
          In English
          <textarea value={messageEn} onChange={(e) => setMessageEn(e.target.value)} maxLength={400} style={{ ...field, minHeight: 92 }} />
          <small>{messageEn.length}/400</small>
        </label>
        {message && (
          <p role="status" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: message.kind === "ok" ? "#1f5b3a" : "#8a2f1d" }}>
            {message.text}
          </p>
        )}
        <button
          type="button"
          onClick={saveMessages}
          disabled={busy !== null}
          style={{
            minHeight: 48,
            borderRadius: 10,
            border: "1px solid #e0c17a",
            background: busy === "save" ? "#f4ecd2" : "#fcf0c9",
            color: "var(--ochre)",
            fontFamily: "inherit",
            fontSize: 15,
            fontWeight: 700,
            cursor: busy ? "default" : "pointer",
          }}
        >
          {busy === "save" ? "جارٍ الحفظ…" : "حفظ الرسالة"}
        </button>
      </section>
    </>
  );
}

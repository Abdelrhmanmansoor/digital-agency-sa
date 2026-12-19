"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "@/components/admin/Desk.module.css";
import type { StoredService } from "@/lib/services-store";
import type { CatalogCategory } from "@/lib/services-catalog";

/* محرّر الخدمة: العربي والإنجليزي جنبًا إلى جنب على الشاشة الكبيرة، وفوق
   بعضهما على الجوال. الحقول النصية الطويلة (النطاق، الفقرات، الوصف للبحث)
   تُكتب كما هي: كل سطر في «ما تحصل عليه» بند مستقل. */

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
  boxSizing: "border-box",
};

const area: React.CSSProperties = { ...field, minHeight: 96, lineHeight: 1.7, resize: "vertical" };
const label: React.CSSProperties = { display: "grid", gap: 6, fontSize: 12.5, fontWeight: 700, color: "var(--muted)" };

type Draft = {
  slug: string;
  cat: string;
  ar: string;
  en: string;
  promiseAr: string;
  promiseEn: string;
  getAr: string;
  getEn: string;
  forAr: string;
  forEn: string;
  metaTitleAr: string;
  metaTitleEn: string;
  metaDescAr: string;
  metaDescEn: string;
  bodyAr: string;
  bodyEn: string;
  published: boolean;
  order: string;
};

function toDraft(service?: StoredService | null): Draft {
  return {
    slug: service?.slug ?? "",
    cat: service?.cat ?? "setup",
    ar: service?.ar ?? "",
    en: service?.en ?? "",
    promiseAr: service?.promiseAr ?? "",
    promiseEn: service?.promiseEn ?? "",
    getAr: (service?.getAr ?? []).join("\n"),
    getEn: (service?.getEn ?? []).join("\n"),
    forAr: service?.forAr ?? "",
    forEn: service?.forEn ?? "",
    metaTitleAr: service?.metaTitleAr ?? "",
    metaTitleEn: service?.metaTitleEn ?? "",
    metaDescAr: service?.metaDescAr ?? "",
    metaDescEn: service?.metaDescEn ?? "",
    bodyAr: service?.bodyAr ?? "",
    bodyEn: service?.bodyEn ?? "",
    published: service?.published !== false,
    order: String(service?.order ?? ""),
  };
}

function lines(value: string): string[] {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

export default function ServiceEditor({
  service,
  categories,
  isStatic,
  mode,
}: {
  service?: StoredService | null;
  categories: CatalogCategory[];
  isStatic: boolean;
  mode: "edit" | "new";
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(toDraft(service));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setSaving(true);
    setMessage(null);
    const payload = {
      slug: draft.slug.trim(),
      cat: draft.cat,
      ar: draft.ar,
      en: draft.en,
      promiseAr: draft.promiseAr,
      promiseEn: draft.promiseEn,
      getAr: lines(draft.getAr),
      getEn: lines(draft.getEn),
      forAr: draft.forAr,
      forEn: draft.forEn,
      metaTitleAr: draft.metaTitleAr,
      metaTitleEn: draft.metaTitleEn,
      metaDescAr: draft.metaDescAr,
      metaDescEn: draft.metaDescEn,
      bodyAr: draft.bodyAr,
      bodyEn: draft.bodyEn,
      published: draft.published,
      order: draft.order.trim() === "" ? undefined : Number(draft.order),
    };
    try {
      const url = mode === "new" ? "/api/admin/services" : `/api/admin/services/${encodeURIComponent(service!.slug)}`;
      const res = await fetch(url, {
        method: mode === "new" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ kind: "error", text: data.error || "ما قدرنا نحفظ. جرّب مرة ثانية." });
        return;
      }
      setMessage({ kind: "ok", text: mode === "new" ? "انضافت الخدمة، وصفحتها صارت موجودة." : "انحفظ. الصفحة تتحدّث فورًا." });
      if (mode === "new") {
        router.replace(`/admin/services/${encodeURIComponent(data.service.slug)}`);
        router.refresh();
        return;
      }
      router.refresh();
    } catch {
      setMessage({ kind: "error", text: "ما وصل الحفظ للخادم. تأكد من الاتصال وجرّب." });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!service) return;
    if (!window.confirm(`حذف خدمة «${draft.ar}»؟ صفحتها تنحذف من الموقع نهائيًا.`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/services/${encodeURIComponent(service.slug)}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage({ kind: "error", text: data.error || "ما قدرنا نحذف الخدمة." });
        return;
      }
      router.replace("/admin/services");
      router.refresh();
    } catch {
      setMessage({ kind: "error", text: "ما وصل الحذف للخادم. جرّب مرة ثانية." });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <section className={styles.panel} style={{ gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={draft.published}
              onChange={(e) => set("published", e.target.checked)}
              style={{ width: 22, height: 22, accentColor: "#725200" }}
            />
            ظاهرة في الموقع
          </label>
          {mode === "edit" && (
            <Link href={`/ar/services/${service!.slug}`} prefetch={false} className={styles.link} target="_blank">
              عرض الصفحة
            </Link>
          )}
        </div>
        <small>
          {draft.published
            ? "الصفحة تظهر في الدليل وخريطة الموقع ونتائج البحث."
            : "مخفية: ما تظهر في الدليل ولا في خريطة الموقع، وصفحتها ترجع «غير موجود». محتواها محفوظ كما هو."}
        </small>

        {isStatic && (
          <p className={styles.muted} style={{ marginBottom: 0, fontSize: 12.5 }}>
            هذه خدمة من الدليل الأصلي: رابطها وترتيبها محفوظان، وتعديلك يُحفظ فوق النص الأصلي ولا يغيّر الرابط.
          </p>
        )}

        <label style={label}>
          الفئة
          <select value={draft.cat} onChange={(e) => set("cat", e.target.value)} style={{ ...field, cursor: "pointer" }}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.ar}</option>
            ))}
          </select>
        </label>

        <label style={label}>
          الرابط المختصر (بالإنجليزية، بدون مسافات)
          <input
            value={draft.slug}
            onChange={(e) => set("slug", e.target.value)}
            disabled={mode === "edit"}
            placeholder="salla-store-speed"
            style={{ ...field, direction: "ltr", opacity: mode === "edit" ? 0.7 : 1 }}
          />
          <small>{mode === "edit" ? "الرابط لا يتغير بعد الإنشاء، حتى لا تنكسر الصفحة المفهرسة." : `الصفحة تصير: /ar/services/${draft.slug || "…"}`}</small>
        </label>
      </section>

      <div className={styles.split}>
        <section className={styles.panel} style={{ gap: 12 }}>
          <h2 style={{ fontSize: 17 }}>العربي</h2>
          <label style={label}>اسم الخدمة<input value={draft.ar} onChange={(e) => set("ar", e.target.value)} style={field} /></label>
          <label style={label}>سطر الوعد (يظهر تحت الاسم)<textarea value={draft.promiseAr} onChange={(e) => set("promiseAr", e.target.value)} style={area} /></label>
          <label style={label}>لمن هذه الخدمة<input value={draft.forAr} onChange={(e) => set("forAr", e.target.value)} style={field} /></label>
          <label style={label}>ما تحصل عليه (بند في كل سطر)<textarea value={draft.getAr} onChange={(e) => set("getAr", e.target.value)} style={area} /></label>
          <label style={label}>فقرة اختيارية أعلى الصفحة<textarea value={draft.bodyAr} onChange={(e) => set("bodyAr", e.target.value)} style={area} /></label>
          <label style={label}>عنوان البحث (Meta title)<input value={draft.metaTitleAr} onChange={(e) => set("metaTitleAr", e.target.value)} style={field} /></label>
          <label style={label}>وصف البحث (Meta description)<textarea value={draft.metaDescAr} onChange={(e) => set("metaDescAr", e.target.value)} style={{ ...area, minHeight: 72 }} /></label>
        </section>

        <section className={styles.panel} style={{ gap: 12 }} dir="ltr">
          <h2 style={{ fontSize: 17 }}>English</h2>
          <label style={label}>Service name<input value={draft.en} onChange={(e) => set("en", e.target.value)} style={field} /></label>
          <label style={label}>Promise line<textarea value={draft.promiseEn} onChange={(e) => set("promiseEn", e.target.value)} style={area} /></label>
          <label style={label}>Who it is for<input value={draft.forEn} onChange={(e) => set("forEn", e.target.value)} style={field} /></label>
          <label style={label}>What you get (one per line)<textarea value={draft.getEn} onChange={(e) => set("getEn", e.target.value)} style={area} /></label>
          <label style={label}>Optional intro paragraph<textarea value={draft.bodyEn} onChange={(e) => set("bodyEn", e.target.value)} style={area} /></label>
          <label style={label}>Meta title<input value={draft.metaTitleEn} onChange={(e) => set("metaTitleEn", e.target.value)} style={field} /></label>
          <label style={label}>Meta description<textarea value={draft.metaDescEn} onChange={(e) => set("metaDescEn", e.target.value)} style={{ ...area, minHeight: 72 }} /></label>
        </section>
      </div>

      <section className={styles.panel} style={{ gap: 10 }}>
        <label style={label}>
          الترتيب داخل الفئة (الأصغر أولًا)
          <input value={draft.order} onChange={(e) => set("order", e.target.value)} inputMode="numeric" style={{ ...field, maxWidth: 160 }} />
        </label>
        {message && (
          <p role="status" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: message.kind === "ok" ? "#1f5b3a" : "#8a2f1d" }}>
            {message.text}
          </p>
        )}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            style={{
              flex: 1,
              minWidth: 180,
              minHeight: 48,
              borderRadius: 10,
              border: "1px solid #e0c17a",
              background: saving ? "#f4ecd2" : "#fcf0c9",
              color: "var(--ochre)",
              fontFamily: "inherit",
              fontSize: 15,
              fontWeight: 700,
              cursor: saving ? "default" : "pointer",
            }}
          >
            {saving ? "جارٍ الحفظ…" : mode === "new" ? "إضافة الخدمة" : "حفظ التغييرات"}
          </button>
          {mode === "edit" && !isStatic && (
            <button
              type="button"
              onClick={remove}
              disabled={deleting}
              style={{ minHeight: 48, padding: "0 16px", borderRadius: 10, border: "1px solid #e3c3b9", background: "#fdf2ef", color: "#8a2f1d", fontFamily: "inherit", fontSize: 14, fontWeight: 700, cursor: deleting ? "default" : "pointer" }}
            >
              {deleting ? "جارٍ الحذف…" : "حذف الخدمة"}
            </button>
          )}
        </div>
        {mode === "edit" && isStatic && <small>خدمات الدليل الأصلي تُخفى ولا تُحذف، لأن صفحتها مفهرسة في جوجل.</small>}
      </section>
    </>
  );
}

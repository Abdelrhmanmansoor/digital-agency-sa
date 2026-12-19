"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "@/components/admin/Desk.module.css";
import type { Project } from "@/lib/db";

const CATEGORIES = [
  { id: "salla", ar: "متاجر سلة" },
  { id: "zid", ar: "متاجر زد" },
  { id: "websites", ar: "مواقع" },
  { id: "branding", ar: "هوية بصرية" },
  { id: "marketing", ar: "تسويق" },
];

const field: React.CSSProperties = {
  width: "100%", minHeight: 46, padding: "10px 12px", fontSize: 15, fontFamily: "inherit",
  color: "var(--ink)", background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10, boxSizing: "border-box",
};
const area: React.CSSProperties = { ...field, minHeight: 96, lineHeight: 1.7, resize: "vertical" };
const label: React.CSSProperties = { display: "grid", gap: 6, fontSize: 12.5, fontWeight: 700, color: "var(--muted)" };

export default function ProjectEditor({ project, mode }: { project?: Project | null; mode: "new" | "edit" }) {
  const router = useRouter();
  const [form, setForm] = useState({
    nameAr: project?.nameAr ?? "",
    nameEn: project?.nameEn ?? "",
    descriptionAr: project?.descriptionAr ?? "",
    descriptionEn: project?.descriptionEn ?? "",
    category: project?.category ?? "salla",
    image: project?.image ?? "",
    url: project?.url ?? "",
    featured: project?.featured ?? false,
    published: project?.published ?? false,
    order: String(project?.order ?? 0),
  });
  /* ما كان عليه النموذج عند الفتح: لا نكتب إلا ما غيّره هو. الحفظ بلا تعديل
     لا يكتب فوق حقول لا نعرفها (اسم إنجليزي، فئة) بقيم مخمّنة. */
  const initial = useRef(form);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    setSaving(true);
    setMessage(null);
    const changed: Record<string, unknown> = {};
    for (const key of Object.keys(form) as (keyof typeof form)[]) {
      if (form[key] !== initial.current[key]) changed[key] = form[key];
    }
    const payload =
      mode === "new"
        ? { ...form, order: Number(form.order) || 0, url: form.url || undefined }
        : { ...changed, ...(changed.order !== undefined ? { order: Number(form.order) || 0 } : {}), ...(changed.url !== undefined ? { url: form.url || undefined } : {}) };
    try {
      const res = await fetch(mode === "new" ? "/api/projects" : `/api/admin/portfolio/${project!.id}`, {
        method: mode === "new" ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage({ kind: "error", text: data.error || "ما قدرنا نحفظ. تأكد من الاسم والصورة." });
        return;
      }
      const data = await res.json().catch(() => ({}));
      setMessage({ kind: "ok", text: "انحفظ، ويظهر في معرض الموقع." });
      if (mode === "new" && data?.id) {
        router.replace(`/admin/portfolio/${data.id}`);
        router.refresh();
        return;
      }
      router.refresh();
    } catch {
      setMessage({ kind: "error", text: "ما وصل الحفظ للخادم. جرّب مرة ثانية." });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!project) return;
    if (!window.confirm(`حذف «${form.nameAr || form.nameEn}» من المعرض؟`)) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      if (!res.ok) {
        setMessage({ kind: "error", text: "ما قدرنا نحذف العمل." });
        return;
      }
      router.replace("/admin/portfolio");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <section className={styles.panel} style={{ gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700 }}>
            <input type="checkbox" checked={form.published} onChange={(e) => set("published", e.target.checked)} style={{ width: 22, height: 22, accentColor: "#725200" }} />
            ظاهر في معرض الرئيسية
          </label>
          {mode === "edit" && project?.url && project.url !== "#" && (
            <Link href={project.url} target="_blank" className={styles.link}>فتح الموقع</Link>
          )}
        </div>
        <label style={label}>
          الفئة
          <select value={form.category} onChange={(e) => set("category", e.target.value)} style={{ ...field, cursor: "pointer" }}>
            {CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.ar}</option>)}
          </select>
        </label>
        <label style={label}>
          ترتيب الظهور (الأصغر أولًا)
          <input value={form.order} onChange={(e) => set("order", e.target.value)} inputMode="numeric" style={{ ...field, maxWidth: 160 }} />
        </label>
      </section>

      <div className={styles.split}>
        <section className={styles.panel} style={{ gap: 12 }}>
          <h2 style={{ fontSize: 17 }}>العربي</h2>
          <label style={label}>اسم العمل<input value={form.nameAr} onChange={(e) => set("nameAr", e.target.value)} style={field} /></label>
          <label style={label}>وصف قصير<textarea value={form.descriptionAr} onChange={(e) => set("descriptionAr", e.target.value)} style={area} /></label>
        </section>
        <section className={styles.panel} style={{ gap: 12 }} dir="ltr">
          <h2 style={{ fontSize: 17 }}>English</h2>
          <label style={label}>Project name<input value={form.nameEn} onChange={(e) => set("nameEn", e.target.value)} style={field} /></label>
          <label style={label}>Short description<textarea value={form.descriptionEn} onChange={(e) => set("descriptionEn", e.target.value)} style={area} /></label>
        </section>
      </div>

      <section className={styles.panel} style={{ gap: 12 }}>
        <h2 style={{ fontSize: 17 }}>الصورة والرابط</h2>
        <label style={label}>
          رابط الصورة
          <input value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="https://…" style={{ ...field, direction: "ltr" }} />
        </label>
        {form.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={form.image} alt="" style={{ width: "100%", maxWidth: 320, borderRadius: 12, border: "1px solid var(--line)" }} />
        )}
        <label style={label}>
          رابط الموقع
          <input value={form.url} onChange={(e) => set("url", e.target.value)} placeholder="https://…" style={{ ...field, direction: "ltr" }} />
        </label>
        {message && (
          <p role="status" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: message.kind === "ok" ? "#1f5b3a" : "#8a2f1d" }}>{message.text}</p>
        )}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            style={{ flex: 1, minWidth: 180, minHeight: 48, borderRadius: 10, border: "1px solid #e0c17a", background: saving ? "#f4ecd2" : "#fcf0c9", color: "var(--ochre)", fontFamily: "inherit", fontSize: 15, fontWeight: 700, cursor: saving ? "default" : "pointer" }}
          >
            {saving ? "جارٍ الحفظ…" : mode === "new" ? "إضافة العمل" : "حفظ التغييرات"}
          </button>
          {mode === "edit" && (
            <button
              type="button"
              onClick={remove}
              disabled={deleting}
              style={{ minHeight: 48, padding: "0 16px", borderRadius: 10, border: "1px solid #e3c3b9", background: "#fdf2ef", color: "#8a2f1d", fontFamily: "inherit", fontSize: 14, fontWeight: 700, cursor: deleting ? "default" : "pointer" }}
            >
              {deleting ? "جارٍ الحذف…" : "حذف العمل"}
            </button>
          )}
        </div>
      </section>
    </>
  );
}

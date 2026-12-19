"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "@/components/admin/Desk.module.css";
import type { StoredPost } from "@/lib/blog-store";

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
const area: React.CSSProperties = { ...field, minHeight: 120, lineHeight: 1.8, resize: "vertical" };
const label: React.CSSProperties = { display: "grid", gap: 6, fontSize: 12.5, fontWeight: 700, color: "var(--muted)" };

export default function BlogEditor({ post }: { post: StoredPost }) {
  const router = useRouter();
  const [titleAr, setTitleAr] = useState(post.titleAr);
  const [titleEn, setTitleEn] = useState(post.titleEn);
  const [excerptAr, setExcerptAr] = useState(post.excerptAr);
  const [excerptEn, setExcerptEn] = useState(post.excerptEn);
  const [contentAr, setContentAr] = useState(post.contentAr);
  const [contentEn, setContentEn] = useState(post.contentEn);
  const [keywordsAr, setKeywordsAr] = useState((post.keywordsAr ?? []).join(", "));
  const [keywordsEn, setKeywordsEn] = useState((post.keywordsEn ?? []).join(", "));
  const [published, setPublished] = useState(post.published !== false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/blog/${encodeURIComponent(post.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleAr,
          titleEn,
          excerptAr,
          excerptEn,
          contentAr,
          contentEn,
          keywordsAr: keywordsAr.split(",").map((k) => k.trim()).filter(Boolean),
          keywordsEn: keywordsEn.split(",").map((k) => k.trim()).filter(Boolean),
          published,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage({ kind: "error", text: data.error || "ما قدرنا نحفظ. جرّب مرة ثانية." });
        return;
      }
      setMessage({ kind: "ok", text: published ? "انحفظ، والصفحة تتحدث فورًا." : "انحفظ كمخفي: الصفحة ترجع «غير موجود» وما تظهر في المدونة." });
      router.refresh();
    } catch {
      setMessage({ kind: "error", text: "ما وصل الحفظ للخادم. تأكد من الاتصال وجرّب." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className={styles.panel} style={{ gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700 }}>
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} style={{ width: 22, height: 22, accentColor: "#725200" }} />
            منشور في الموقع
          </label>
          <Link href={`/ar/blog/${post.id}`} prefetch={false} className={styles.link} target="_blank">
            عرض المقال
          </Link>
        </div>
        <small>
          {published
            ? "الصفحة ظاهرة في المدونة وخريطة الموقع وfeed."
            : "مخفي: الصفحة ترجع «غير موجود»، وما تظهر في الفهرس ولا في خريطة الموقع. النص محفوظ."}
        </small>
        <small style={{ fontFamily: "'Space Mono', monospace", direction: "ltr", fontSize: 11 }}>{post.id}</small>
      </section>

      <div className={styles.split}>
        <section className={styles.panel} style={{ gap: 12 }}>
          <h2 style={{ fontSize: 17 }}>العربي</h2>
          <label style={label}>العنوان<input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} style={field} /></label>
          <label style={label}>المقتطف<textarea value={excerptAr} onChange={(e) => setExcerptAr(e.target.value)} style={{ ...area, minHeight: 90 }} /></label>
          <label style={label}>نص المقال (HTML أو نص عادي)<textarea value={contentAr} onChange={(e) => setContentAr(e.target.value)} style={{ ...area, minHeight: 320, fontFamily: "'Space Mono', monospace", fontSize: 13 }} /></label>
          <label style={label}>كلمات البحث (بفاصلة)<input value={keywordsAr} onChange={(e) => setKeywordsAr(e.target.value)} style={field} /></label>
        </section>

        <section className={styles.panel} style={{ gap: 12 }} dir="ltr">
          <h2 style={{ fontSize: 17 }}>English</h2>
          <label style={label}>Title<input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} style={field} /></label>
          <label style={label}>Excerpt<textarea value={excerptEn} onChange={(e) => setExcerptEn(e.target.value)} style={{ ...area, minHeight: 90 }} /></label>
          <label style={label}>Article body (HTML or plain)<textarea value={contentEn} onChange={(e) => setContentEn(e.target.value)} style={{ ...area, minHeight: 320, fontFamily: "'Space Mono', monospace", fontSize: 13 }} /></label>
          <label style={label}>Keywords (comma separated)<input value={keywordsEn} onChange={(e) => setKeywordsEn(e.target.value)} style={field} /></label>
        </section>
      </div>

      <section className={styles.panel} style={{ gap: 10 }}>
        {message && (
          <p role="status" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: message.kind === "ok" ? "#1f5b3a" : "#8a2f1d" }}>
            {message.text}
          </p>
        )}
        <button
          type="button"
          onClick={save}
          disabled={saving}
          style={{
            minHeight: 50, borderRadius: 10, border: "1px solid #e0c17a",
            background: saving ? "#f4ecd2" : "#fcf0c9", color: "var(--ochre)",
            fontFamily: "inherit", fontSize: 15, fontWeight: 700, cursor: saving ? "default" : "pointer",
          }}
        >
          {saving ? "جارٍ الحفظ…" : "حفظ المقال"}
        </button>
        <small>الرابط وتاريخ النشر ما يتغيران. المقال المخفي يبقى محفوظًا ويمكن إرجاعه بضغطة.</small>
      </section>
    </>
  );
}

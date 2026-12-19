import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { readPostsForAdmin } from "@/lib/blog-store";
import { CLUSTERS } from "@/lib/blog/types";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import { arabicDate } from "@/lib/invoice-view";

const CLUSTER_LABEL = new Map(CLUSTERS.map((cluster) => [cluster.id, cluster.ar]));

const FILTERS = [
  { key: "all", label: "الكل" },
  { key: "published", label: "منشور" },
  { key: "hidden", label: "مخفي" },
] as const;

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const params = await searchParams;
  const state = FILTERS.some((item) => item.key === params.state) ? (params.state as string) : "all";

  /* المدونة الحقيقية: نفس المقالات التي تُقرأ في الموقع، لا مخزن المقالات القديم. */
  const posts = await readPostsForAdmin();
  const hidden = posts.filter((post) => post.published === false).length;
  const rows = posts.filter((post) => (state === "all" ? true : state === "hidden" ? post.published === false : post.published !== false));

  return (
    <Desk active="/admin/articles" section="المحتوى" title="المقالات" subtitle="مقالات المدونة كما هي على الموقع: عدّل، أخفِ، وأعد.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>مدونة الموقع</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          {posts.length} <span style={{ fontSize: 16, fontWeight: 600 }}>مقال</span>
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {hidden === 0 ? "كل المقالات منشورة." : `${hidden} مخفي · ${posts.length - hidden} منشور`}
        </p>
      </section>

      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }} role="tablist" aria-label="تصفية المقالات">
        {FILTERS.map((item) => {
          const active = state === item.key;
          return (
            <Link
              key={item.key}
              href={`/admin/articles?state=${item.key}`}
              prefetch={false}
              role="tab"
              aria-selected={active}
              style={{
                flex: "none", minHeight: 42, display: "inline-flex", alignItems: "center", padding: "0 13px", borderRadius: 999,
                fontSize: 13, fontWeight: 700, border: `1px solid ${active ? "#e0c17a" : "var(--line)"}`,
                background: active ? "#fcf0c9" : "var(--card)", color: active ? "var(--ochre)" : "var(--muted)",
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <DeskSection title={state === "hidden" ? "المقالات المخفية" : state === "published" ? "المنشورة" : "كل المقالات"}>
        {rows.length > 0 ? (
          <ul className={styles.list}>
            {rows.map((post) => (
              <li key={post.id}>
                <Link href={`/admin/articles/${encodeURIComponent(post.id)}`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto", opacity: post.published === false ? 0.7 : 1 }}>
                  <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                      {post.published === false && (
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 20, background: "#f0eeea", color: "#6b675f" }}>مخفي</span>
                      )}
                      <small style={{ fontSize: 10.5 }}>{CLUSTER_LABEL.get(post.cluster) ?? post.cluster}</small>
                    </span>
                    <strong style={{ fontSize: 14.5, overflowWrap: "anywhere" }} dir="auto">{post.titleAr}</strong>
                    <small style={{ fontSize: 11.5 }}>{arabicDate(post.date)}</small>
                  </span>
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}><Icon name="web" /></span>
            <h3>ما فيه مقالات في هذا التصنيف</h3>
            <p>غيّر التصنيف أو افتح مقالًا من القائمة الكاملة.</p>
          </div>
        )}
      </DeskSection>
      <p className={styles.muted} style={{ fontSize: 11.5, textAlign: "center" }}>
        {posts.length} مقالًا. الإخفاء يوقف الصفحة عن الزوار وجوجل، والحذف غير متاح لأن الروابط مفهرسة.
      </p>
    </Desk>
  );
}

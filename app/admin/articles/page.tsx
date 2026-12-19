import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { articlesDB, type Article } from "@/lib/db";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import { arabicDate } from "@/lib/invoice-view";

const STATUS_LABELS: Record<Article["status"], string> = {
  published: "منشور",
  draft: "مسودة",
  scheduled: "مجدول",
};

const STATUS_TONE: Record<Article["status"], { bg: string; fg: string }> = {
  published: { bg: "#e8f3ea", fg: "#1f5b3a" },
  draft: { bg: "#efece4", fg: "#5d5a52" },
  scheduled: { bg: "#fdf2d8", fg: "#7a5a05" },
};

const FILTERS = [
  { key: "all", label: "الكل" },
  { key: "published", label: "منشور" },
  { key: "draft", label: "مسودات" },
  { key: "scheduled", label: "مجدول" },
] as const;

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const params = await searchParams;
  const filter = FILTERS.some((item) => item.key === params.status) ? (params.status as string) : "all";

  const articles = await articlesDB.getAll();
  const published = articles.filter((article) => article.status === "published").length;
  const drafts = articles.filter((article) => article.status === "draft").length;
  const rows = articles
    .filter((article) => filter === "all" || article.status === filter)
    .sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));

  return (
    <Desk active="/admin/articles" section="المحتوى" title="المقالات" subtitle="كل مقال في سطر: عنوانه، تصنيفه، وحالته.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>مدونة الموقع</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          {articles.length} <span style={{ fontSize: 16, fontWeight: 600 }}>مقال</span>
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {articles.length === 0
            ? "ما فيه مقالات بعد."
            : [published > 0 ? `${published} منشور` : "", drafts > 0 ? `${drafts} مسودة` : ""].filter(Boolean).join(" · ")}
        </p>
        <div className={styles.actions} style={{ marginTop: 4 }}>
          <Link href="/admin/articles/new" prefetch={false} className={styles.action} style={{ minHeight: 46, padding: "10px 16px", fontSize: 14.5 }}>
            + مقال جديد
          </Link>
        </div>
      </section>

      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }} role="tablist" aria-label="تصفية المقالات">
        {FILTERS.map((item) => {
          const active = filter === item.key;
          return (
            <Link
              key={item.key}
              href={`/admin/articles?status=${item.key}`}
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

      <DeskSection title={filter === "all" ? "كل المقالات" : FILTERS.find((item) => item.key === filter)?.label ?? "المقالات"}>
        {rows.length > 0 ? (
          <ul className={styles.list}>
            {rows.map((article) => {
              const tone = STATUS_TONE[article.status] ?? STATUS_TONE.draft;
              return (
                <li key={article.id}>
                  <Link href={`/admin/articles/${article.id}/edit`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
                    <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 20, background: tone.bg, color: tone.fg }}>
                          {STATUS_LABELS[article.status] ?? article.status}
                        </span>
                        {article.category && <small style={{ fontSize: 10.5 }}>{article.category}</small>}
                      </span>
                      <strong style={{ fontSize: 14.5, overflowWrap: "anywhere" }} dir="auto">{article.titleAr || article.titleEn}</strong>
                      <small style={{ fontSize: 11.5 }}>{arabicDate(article.publishedAt || article.createdAt)}</small>
                    </span>
                    <Icon name="arrow" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}><Icon name="web" /></span>
            <h3>{articles.length === 0 ? "ما فيه مقالات بعد" : "ما فيه مقالات في هذا التصنيف"}</h3>
            <p>{articles.length === 0 ? "أول مقال تكتبه يظهر في المدونة وصفحاته تُفهرس." : "جرّب تصنيفًا آخر."}</p>
            <Link href="/admin/articles/new" prefetch={false} className={styles.action} style={{ minHeight: 44 }}>كتابة مقال</Link>
          </div>
        )}
      </DeskSection>
    </Desk>
  );
}

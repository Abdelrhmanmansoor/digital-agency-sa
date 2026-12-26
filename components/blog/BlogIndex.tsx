/* The blog index: every article in the server HTML, and one small client island
   (BlogFilter) that hides cards when a topic is picked. Keeping the cards on the
   server is what lets a crawler read the whole index; keeping the filter off the
   cards is what stops the document from carrying the index twice. */

import Link from "next/link";
import { CLUSTERS } from "@/lib/articles";
import type { StoredPost } from "@/lib/blog-store";
import BlogFilter from "./BlogFilter";
import styles from "./BlogIndex.module.css";

export default function BlogIndex({ locale, posts }: { locale: string; posts: StoredPost[] }) {
  const isRTL = locale === "ar";
  const lang = (locale === "ar" ? "ar" : locale === "fr" ? "fr" : "en") as "ar" | "en" | "fr";

  const label = {
    all: isRTL ? "كل المقالات" : lang === "fr" ? "Tous" : "All articles",
    count: isRTL ? "{n} مقالًا" : lang === "fr" ? "{n} articles" : "{n} articles",
    read: isRTL ? "دقيقة" : lang === "fr" ? "min" : "min",
  };

  return (
    <>
      <BlogFilter countTemplate={label.count} />
      <div
        role="group"
        aria-label={isRTL ? "تصفية حسب الموضوع" : "Filter by topic"}
        className={styles.filters}
      >
        <button type="button" data-filter="all" aria-pressed="true">
          {label.all}
          <span>{posts.length}</span>
        </button>
        {CLUSTERS.map((cluster) => {
          const n = posts.filter((a) => a.cluster === cluster.id).length;
          return (
            <button key={cluster.id} type="button" data-filter={cluster.id} aria-pressed="false">
              {cluster[lang]}
              <span>{n}</span>
            </button>
          );
        })}
      </div>

      {CLUSTERS.map((cluster) => (
        <p key={cluster.id} className={styles.blurb} data-blurb={cluster.id} hidden>
          {isRTL ? cluster.blurbAr : cluster.blurbEn}
        </p>
      ))}

      <p className={styles.count} data-count>{label.count.replace("{n}", String(posts.length))}</p>

      <div className={styles.grid}>
        {posts.map((article) => {
          const cluster = CLUSTERS.find((c) => c.id === article.cluster);
          return (
            <Link key={article.id} href={`/${locale}/blog/${article.id}`} className={styles.card} data-cluster={article.cluster}>
              <article>
                <div className={styles.top}>
                  <span className={styles.cluster}>{cluster ? cluster[lang] : ""}</span>
                  <time dateTime={article.date}>{article.date}</time>
                </div>
                <h2>{isRTL ? article.titleAr : article.titleEn}</h2>
                <p>{isRTL ? article.excerptAr : article.excerptEn}</p>
                <div className={styles.foot}>
                  <span>
                    {article.readTime} {label.read}
                  </span>
                  <span className={styles.go} aria-hidden>
                    {isRTL ? "←" : "→"}
                  </span>
                </div>
              </article>
            </Link>
          );
        })}
      </div>
    </>
  );
}

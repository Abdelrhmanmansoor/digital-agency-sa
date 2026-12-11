"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import styles from "./CatalogBrowser.module.css";

/* ═══════════════════════════════════════════════════════════════════════════
   SERVICE CATALOGUE BROWSER
   With 250 services the catalogue stopped being something a merchant could
   scroll through. This adds the three things a long list needs: a search box
   that understands Arabic spelling variants, one chip per category with its
   count, and a jump that survives a shared link (#cat-<id> or ?cat=<id>).

   Every card is still rendered in the server HTML; filtering only toggles
   `hidden`, so crawlers and the sitemap see the whole catalogue whatever a
   visitor has typed.
═══════════════════════════════════════════════════════════════════════════ */

export interface BrowserCategory {
  id: string;
  name: string;
  blurb: string;
}

export interface BrowserService {
  slug: string;
  cat: string;
  name: string;
  promise: string;
  forWho: string;
}

interface Copy {
  searchLabel: string;
  searchPlaceholder: string;
  all: string;
  results: (n: number) => string;
  emptyTitle: string;
  emptyBody: string;
  emptyCta: string;
  clear: string;
  forLabel: string;
  filterLabel: string;
}

const COPY: Record<"ar" | "en", Copy> = {
  ar: {
    searchLabel: "ابحث في الخدمات",
    searchPlaceholder: "اكتب ما تحتاجه: سيو، ثيم، إعلانات سناب، ربط ERP…",
    all: "كل الخدمات",
    results: (n) => (n === 0 ? "لا توجد نتيجة" : n === 1 ? "خدمة واحدة" : n === 2 ? "خدمتان" : n <= 10 ? `${n} خدمات` : `${n} خدمة`),
    emptyTitle: "لم نجد خدمة بهذا الاسم",
    emptyBody: "جرّب كلمة أخرى، أو أرسل لنا ما تحتاجه وسنخبرك إن كنا ننفذه.",
    emptyCta: "اسألنا عبر واتساب",
    clear: "مسح البحث",
    forLabel: "لمن:",
    filterLabel: "تصفية حسب الفئة",
  },
  en: {
    searchLabel: "Search the services",
    searchPlaceholder: "Type what you need: SEO, theme, Snapchat ads, ERP…",
    all: "All services",
    results: (n) => (n === 0 ? "No results" : n === 1 ? "1 service" : `${n} services`),
    emptyTitle: "No service matches that",
    emptyBody: "Try another word, or tell us what you need and we will say whether we do it.",
    emptyCta: "Ask on WhatsApp",
    clear: "Clear search",
    forLabel: "For:",
    filterLabel: "Filter by category",
  },
};

/* Arabic is written several ways for the same word: hamza forms of alef,
   taa marbuta vs haa, alef maqsura vs yaa, optional diacritics and tatweel.
   Folding them lets "تحسين الصوره" find "تحسين الصورة". */
function fold(input: string) {
  return input
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function readInitialCat(valid: Set<string>): string {
  if (typeof window === "undefined") return "all";
  const fromQuery = new URLSearchParams(window.location.search).get("cat");
  const fromHash = window.location.hash.startsWith("#cat-") ? window.location.hash.slice(5) : null;
  const pick = fromQuery || fromHash;
  return pick && valid.has(pick) ? pick : "all";
}

export default function CatalogBrowser({
  locale,
  categories,
  services,
  whatsappBase,
}: {
  locale: string;
  categories: BrowserCategory[];
  services: BrowserService[];
  whatsappBase: string;
}) {
  const t = COPY[locale === "ar" ? "ar" : "en"];
  const arrow = locale === "ar" ? "←" : "→";
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");

  const validCats = useMemo(() => new Set(categories.map((c) => c.id)), [categories]);

  useEffect(() => {
    const initial = readInitialCat(validCats);
    if (initial !== "all") {
      setCat(initial);
      document.getElementById("catalog-browser")?.scrollIntoView({ block: "start" });
    }
  }, [validCats]);

  const index = useMemo(
    () => services.map((s) => ({ slug: s.slug, cat: s.cat, text: fold(`${s.name} ${s.promise} ${s.forWho}`) })),
    [services],
  );

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of services) m.set(s.cat, (m.get(s.cat) ?? 0) + 1);
    return m;
  }, [services]);

  const terms = fold(query).split(" ").filter(Boolean);
  const visible = new Set(
    index
      .filter((s) => (cat === "all" || s.cat === cat) && terms.every((term) => s.text.includes(term)))
      .map((s) => s.slug),
  );

  function chooseCat(id: string) {
    setCat(id);
    const url = new URL(window.location.href);
    url.searchParams.delete("cat");
    url.hash = id === "all" ? "" : `cat-${id}`;
    window.history.replaceState(null, "", url.toString());
  }

  const askLink = `${whatsappBase}?text=${encodeURIComponent(
    locale === "ar" ? `مرحبًا، أبحث عن خدمة: ${query.trim()}` : `Hello, I am looking for: ${query.trim()}`,
  )}`;

  return (
    <div id="catalog-browser" className={styles.browser}>
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <label htmlFor="catalog-search" className={styles.srOnly}>
            {t.searchLabel}
          </label>
          <svg className={styles.searchIcon} viewBox="0 0 24 24" width="18" height="18" aria-hidden>
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            id="catalog-search"
            type="search"
            className={styles.search}
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            enterKeyHint="search"
          />
          {query && (
            <button type="button" className={styles.clear} onClick={() => setQuery("")} aria-label={t.clear}>
              ×
            </button>
          )}
        </div>
        <div className={styles.chips} role="group" aria-label={t.filterLabel}>
          <button type="button" className={styles.chip} aria-pressed={cat === "all"} onClick={() => chooseCat("all")}>
            {t.all}
            <span className={styles.chipCount}>{services.length}</span>
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={styles.chip}
              aria-pressed={cat === c.id}
              onClick={() => chooseCat(c.id)}
            >
              {c.name}
              <span className={styles.chipCount}>{counts.get(c.id) ?? 0}</span>
            </button>
          ))}
        </div>
        <p className={styles.count} aria-live="polite">
          {t.results(visible.size)}
        </p>
      </div>

      {categories.map((c) => {
        const items = services.filter((s) => s.cat === c.id);
        const shown = items.some((s) => visible.has(s.slug));
        return (
          <section key={c.id} id={`cat-${c.id}`} className={styles.group} hidden={!shown} aria-labelledby={`cat-h-${c.id}`}>
            <div className={styles.groupHead}>
              <h3 id={`cat-h-${c.id}`}>
                {c.name}
                <span className={styles.groupCount}>{items.length}</span>
              </h3>
              <p>{c.blurb}</p>
            </div>
            <ul className={styles.grid}>
              {items.map((s) => (
                <li key={s.slug} className={styles.card} hidden={!visible.has(s.slug)}>
                  <h4>
                    <Link href={`/${locale}/services/${s.slug}`}>{s.name}</Link>
                  </h4>
                  <p>{s.promise}</p>
                  <p className={styles.forWho}>
                    <b>{t.forLabel}</b> {s.forWho}
                  </p>
                  <span className={styles.arrow} aria-hidden>
                    {arrow}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {visible.size === 0 && (
        <div className={styles.empty} role="status">
          <h3>{t.emptyTitle}</h3>
          <p>{t.emptyBody}</p>
          <div className={styles.emptyActions}>
            <a href={askLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
              {t.emptyCta}
            </a>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setQuery("");
                chooseCat("all");
              }}
            >
              {t.clear}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

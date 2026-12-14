"use client";

import { useMemo, useState } from "react";
import { MORE_COUPONS } from "@/lib/theme-coupons";
import { CopyCode } from "./CouponGrid";
import { COPY, type Lang } from "./copy";
import styles from "./Showcase.module.css";

/* Every other theme in the affiliate catalogue, as compact tiles with a live
   search. All tiles are in the first HTML; search only hides them.

   Each tile carries the theme's own listing image from the Salla theme store
   (/themes/coupons/<theme id>.webp), and the image links back to that theme's
   page. Themes with no listing image we could match get a branded placeholder
   in the site palette instead of a borrowed picture. */

const PALETTE = [
  ["#ffe7b8", "#f2b705"], ["#dbeafe", "#5b8def"], ["#fde2e4", "#e86a92"], ["#dcfce7", "#2fa46a"],
  ["#ede9fe", "#8b6cf0"], ["#fff1e6", "#f08a3c"], ["#e0f7fa", "#1fa6b8"], ["#f3f4f6", "#4b5563"],
];
const hue = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % PALETTE.length;
/* Arabic letters without diacritics/tatweel, so "تَميّم" matches "تميم". */
const norm = (s: string) => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

export default function AllCoupons({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const FIRST = 24;
  const list = useMemo(() => {
    const sorted = [...MORE_COUPONS].sort((a, b) => a.name.localeCompare(b.name, "ar"));
    const n = norm(q.trim());
    return n ? sorted.filter((x) => norm(x.name).includes(n) || x.code.toLowerCase().includes(n)) : sorted;
  }, [q]);

  return (
    <>
      <div className={styles.search}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} />
        <span>
          {list.length} {t.countSuffix}
        </span>
      </div>
      <ul className={styles.tiles}>
        {list.map((x, i) => {
          const [bg, fg] = PALETTE[hue(x.name)];
          return (
            <li key={x.id} id={`theme-${x.id}`} className={styles.tile} data-more={(!all && !q && i >= FIRST) || undefined}>
              <a className={styles.tileShot} href={x.link} target="_blank" rel="sponsored noopener" tabIndex={-1} aria-hidden>
                {x.image ? (
                  <img
                    src={x.image}
                    alt=""
                    width={560}
                    height={420}
                    loading="lazy"
                    decoding="async"
                    sizes="(max-width: 640px) 92vw, 268px"
                  />
                ) : (
                  <span className={styles.tilePh} style={{ background: `linear-gradient(140deg, ${bg}, #fff)`, color: fg }}>
                    <b>{x.name}</b>
                    <small>Solimanx</small>
                  </span>
                )}
              </a>
              <div className={styles.tileName}>
                <b>
                  {t.themePrefix} {x.name}
                </b>
                <a href={x.link} target="_blank" rel="sponsored noopener">
                  {t.openTheme} <span aria-hidden>↗</span>
                </a>
              </div>
              {x.code ? <CopyCode code={x.code} lang={lang} /> : <p className={styles.tileLink}>{t.linkOnlyShort}</p>}
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className={styles.empty}>{t.noResults}</p>}
      {!all && !q && list.length > FIRST && (
        <div className={styles.moreWrap}>
          <button type="button" className={styles.more} onClick={() => setAll(true)}>
            {t.showAll(list.length)}
          </button>
        </div>
      )}
    </>
  );
}

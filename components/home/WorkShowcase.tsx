"use client";

/* Live stores, shown one at a time in a frosted-glass frame. The focused
   store sits centre stage; its neighbours tilt away on either side and fade,
   so the eye always lands on one site. Glass chips underneath name every
   store and jump straight to it. Auto-advances slowly, pauses on hover,
   focus or a reduced-motion preference. */

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./WorkShowcase.module.css";

export type ShowcaseItem = { key: string; name: string; note: string | null; url: string; domain: string; shot: string; fallback: string | null; noSeo?: boolean };

export default function WorkShowcase({ items, lang, visit }: { items: ShowcaseItem[]; lang: string; visit: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const rtl = lang === "ar";
  const n = items.length;
  const touch = useRef<number | null>(null);

  const go = useCallback((d: number) => setActive((a) => (a + d + n) % n), [n]);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => go(1), 4800);
    return () => window.clearInterval(id);
  }, [paused, go]);

  /* Shortest signed distance from the active card, so the ring wraps. */
  const offset = (i: number) => {
    let d = i - active;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const current = items[active];

  return (
    <div
      className={styles.root}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className={styles.aura} aria-hidden />

      <div
        className={styles.stage}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current == null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          touch.current = null;
          if (Math.abs(dx) > 40) go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
        }}
      >
        {items.map((p, i) => {
          const d = offset(i);
          const abs = Math.abs(d);
          if (abs > 2) return null;
          /* In RTL the "next" card sits on the left. */
          const side = rtl ? -d : d;
          const isActive = d === 0;
          return (
            <a
              key={p.key}
              href={isActive ? p.url : undefined}
              target={isActive ? "_blank" : undefined}
              rel={p.noSeo ? "nofollow noopener noreferrer" : "noreferrer"}
              role={isActive ? undefined : "button"}
              tabIndex={isActive ? 0 : -1}
              aria-hidden={!isActive || undefined}
              aria-label={isActive ? `${p.name} — ${p.domain}` : undefined}
              onClick={(e) => {
                if (!isActive) {
                  e.preventDefault();
                  setActive(i);
                }
              }}
              className={styles.card}
              data-active={isActive || undefined}
              style={
                {
                  "--x": side,
                  "--abs": abs,
                  zIndex: 10 - abs,
                } as React.CSSProperties
              }
            >
              <span className={styles.glass}>
                <span className={styles.bar} dir="ltr">
                  <span className={styles.dots} aria-hidden>
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={styles.url} dir="ltr">
                    {p.domain}
                  </span>
                </span>
                <span className={styles.screen}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a live capture of the client's site */}
                  <img
                    src={`${p.shot}?w=800`}
                    srcSet={`${p.shot}?w=480 480w, ${p.shot}?w=800 800w`}
                    sizes="(max-width: 760px) 90vw, 520px"
                    alt={p.noSeo ? "" : p.name}
                    width={1440}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      if (p.fallback && !e.currentTarget.src.endsWith(p.fallback)) e.currentTarget.src = p.fallback;
                    }}
                  />
                </span>
              </span>
            </a>
          );
        })}

        <button type="button" className={`${styles.nav} ${styles.prev}`} onClick={() => go(-1)} aria-label={rtl ? "السابق" : "Previous"}>
          <span aria-hidden>{rtl ? "›" : "‹"}</span>
        </button>
        <button type="button" className={`${styles.nav} ${styles.next}`} onClick={() => go(1)} aria-label={rtl ? "التالي" : "Next"}>
          <span aria-hidden>{rtl ? "‹" : "›"}</span>
        </button>
      </div>

      <div className={styles.caption} aria-live="polite">
        <div>
          <b>{current.name}</b>
          {current.note && <span>{current.note}</span>}
        </div>
        <a href={current.url} target="_blank" rel={current.noSeo ? "nofollow noopener noreferrer" : "noreferrer"} className={styles.visit}>
          {visit} <i aria-hidden>↗</i>
        </a>
      </div>

      <div className={styles.chips} role="tablist" aria-label={rtl ? "المتاجر" : "Stores"}>
        {items.map((p, i) => (
          <button
            key={p.key}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={styles.chip}
            onClick={() => setActive(i)}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

/* Sticky index of the portfolio collections. Highlights the collection on
   screen and keeps its chip in view, so the visitor always knows where they
   are and can jump to any other collection in one tap. */

import { useEffect, useRef, useState } from "react";
import styles from "./AiPortfolio.module.css";

export default function WorkIndex({ items, label }: { items: { id: string; label: string }[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const els = items.map((x) => document.getElementById(x.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  /* Keep the active chip visible inside the scrolling bar. */
  useEffect(() => {
    const chip = bar.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    const track = bar.current?.firstElementChild as HTMLElement | null;
    if (!chip || !track) return;
    const c = chip.getBoundingClientRect();
    const t = track.getBoundingClientRect();
    if (c.left < t.left || c.right > t.right) track.scrollBy({ left: c.left - t.left - (t.width - c.width) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav ref={bar} className={styles.index} aria-label={label}>
      <div className={styles.indexTrack}>
        {items.map((x, i) => (
          <a key={x.id} href={`#${x.id}`} data-id={x.id} aria-current={x.id === active ? "true" : undefined}>
            <span aria-hidden>{String(i + 1).padStart(2, "0")}</span>
            {x.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

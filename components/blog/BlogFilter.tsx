"use client";

/* The blog index's filter, without the index itself.
   The cards are server HTML — every article stays in the document so a crawler
   sees the whole index — and this single island answers the cluster buttons by
   toggling the `hidden` attribute on those cards. Before this the whole index
   was one client component, so every card was also serialised into the RSC
   payload and hydrated: 225 KB of document for a page whose only interaction is
   hiding a few cards. */

import { useEffect } from "react";

export default function BlogFilter({ countTemplate }: { countTemplate: string }) {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const button = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-filter]");
      if (!button) return;
      const wanted = button.dataset.filter || "all";

      document.querySelectorAll<HTMLElement>("[data-filter]").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === button));
      });

      let shown = 0;
      document.querySelectorAll<HTMLElement>("[data-cluster]").forEach((card) => {
        const match = wanted === "all" || card.dataset.cluster === wanted;
        card.hidden = !match;
        if (match) shown++;
      });

      const count = document.querySelector<HTMLElement>("[data-count]");
      if (count) count.textContent = countTemplate.replace("{n}", String(shown));

      document.querySelectorAll<HTMLElement>("[data-blurb]").forEach((blurb) => {
        blurb.hidden = wanted === "all" || blurb.dataset.blurb !== wanted;
      });
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [countTemplate]);

  return null;
}

"use client";

/* One island for the whole gallery page instead of forty-three.
   Every collection used to be a client component: twenty-one preview grids with
   sixty-three image error handlers, twenty-one share buttons and the viewer each
   hydrated on load. The markup is now plain server HTML that carries what the
   interaction needs in data attributes, and this single component listens once
   for clicks and image errors on the document. The viewer itself is still only
   fetched the first time someone opens a collection. */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/site";
import { controls, type GallerySample } from "./gallery-copy";
import styles from "./AiPortfolio.module.css";

const GalleryDialog = dynamic(() => import("./GalleryDialog").then((m) => m.GalleryDialog), { ssr: false });

export type GalleryData = Record<string, { title: string; samples: GallerySample[] }>;

export function GalleryController({ locale, galleries }: { locale: Locale; galleries: GalleryData }) {
  const [open, setOpen] = useState<{ id: string; at: number } | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const t = controls[locale];

  useEffect(() => {
    async function share(button: HTMLElement, url: string, title: string) {
      if (navigator.share) {
        try {
          await navigator.share({ title, url });
          return;
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") return;
        }
      }
      const label = button.querySelector("[data-share-label]");
      try {
        await navigator.clipboard.writeText(url);
        if (label) label.textContent = t.copied;
      } catch {
        const field = document.createElement("input");
        field.className = styles.copyField;
        field.readOnly = true;
        field.dir = "ltr";
        field.value = url;
        field.setAttribute("aria-label", t.copy);
        button.after(field);
        field.focus();
        field.select();
      }
    }

    function onClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null;
      const trigger = target?.closest<HTMLElement>("[data-share-url],[data-gallery-open]");
      if (!trigger) return;
      const shareUrl = trigger.dataset.shareUrl;
      if (shareUrl) {
        event.preventDefault();
        void share(trigger, shareUrl, trigger.dataset.shareTitle || "");
        return;
      }
      const galleryId = trigger.dataset.galleryOpen;
      if (!galleryId) return;
      event.preventDefault();
      opener.current = trigger;
      setOpen({ id: galleryId, at: Number(trigger.dataset.galleryIndex || 0) });
    }

    /* Image fallbacks: one listener per preview image, added here instead of as a
       React prop, and a check for images that already failed before this ran. */
    function fix(image: HTMLImageElement) {
      const original = image.dataset.original;
      if (!original || image.dataset.fellBack) return;
      image.dataset.fellBack = "1";
      image.src = original;
    }
    const onError = (event: Event) => fix(event.currentTarget as HTMLImageElement);
    const images = Array.from(document.querySelectorAll<HTMLImageElement>("img[data-original]"));
    images.forEach((image) => {
      image.addEventListener("error", onError);
      if (image.complete && image.naturalWidth === 0) fix(image);
    });

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      images.forEach((image) => image.removeEventListener("error", onError));
    };
  }, [t.copied, t.copy]);

  const entry = open ? galleries[open.id] : null;

  return entry && open ? (
    <GalleryDialog
      id={open.id}
      title={entry.title}
      samples={entry.samples}
      locale={locale}
      startAt={open.at}
      onClose={() => {
        setOpen(null);
        opener.current?.focus({ preventScroll: true });
      }}
    />
  ) : null;
}

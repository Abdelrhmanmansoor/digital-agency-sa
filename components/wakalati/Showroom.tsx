"use client";

import { useEffect, useRef, useState } from "react";
import { BLOCKS, DEMOS, GROUPS, type BlockGroup } from "@/lib/wakalati/data";
import styles from "./Wakalati.module.css";

const nameOf = (slug: string) => BLOCKS.find((b) => b.slug === slug)?.name ?? "";

export function BlockImage({ slug, eager }: { slug: string; eager?: boolean }) {
  return <img src={`/wakalati/blocks/${slug}.webp`} width={960} height={600} alt={`عنصر ${nameOf(slug)} في ثيم وكالتي`} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

/** Ready orders of the home page, and a random one, inside a browser frame. */
export function Demos() {
  const [id, setId] = useState(DEMOS[0].id);
  const [random, setRandom] = useState<string[] | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const demo = DEMOS.find((d) => d.id === id)!;
  const blocks = random ?? demo.blocks;

  const show = (next: string[] | null, demoId = id) => {
    setRandom(next);
    setId(demoId);
    screen.current?.scrollTo({ top: 0 });
  };
  const shuffle = () => {
    const pick = (group: BlockGroup, count: number) =>
      BLOCKS.filter((b) => b.group === group).map((b) => ({ b, at: Math.random() })).sort((a, z) => a.at - z.at).slice(0, count).map(({ b }) => b.slug);
    const hero = Math.random() < 0.5 ? "hero-studio" : "hero-panels";
    show([hero, ...pick("motion", 2), ...pick("services", 2), ...pick("proof", 2), ...pick("products", 1), ...pick("contact", 1)]);
  };

  return (
    <div className={styles.demo}>
      <div className={styles.demoSide}>
        <div className={styles.demoList} role="group" aria-label="ترتيبات جاهزة">
          {DEMOS.map((d) => (
            <button key={d.id} type="button" aria-pressed={!random && d.id === id} onClick={() => show(null, d.id)}>
              <strong>{d.name}</strong>
              <span>{d.note}</span>
            </button>
          ))}
          <button type="button" aria-pressed={Boolean(random)} onClick={shuffle}>
            <strong>ترتيب عشوائي</strong>
            <span>اضغط أكثر من مرة لترى أفكارًا جديدة.</span>
          </button>
        </div>
        <ol className={styles.order} aria-label="ترتيب العناصر المعروض">
          {blocks.map((slug) => (
            <li key={slug}>{nameOf(slug)}</li>
          ))}
        </ol>
      </div>
      <figure className={styles.browser}>
        <div className={styles.browserBar} aria-hidden="true">
          <i />
          <i />
          <i />
          <span>{random ? "ترتيب عشوائي" : demo.name}</span>
        </div>
        <div className={styles.browserScreen} ref={screen} tabIndex={0} role="region" aria-label="معاينة ترتيب الصفحة، مرّر للأسفل">
          {blocks.map((slug) => (
            <BlockImage key={slug} slug={slug} />
          ))}
        </div>
        <figcaption>مرّر داخل الإطار. الصور من عناصر الثيم نفسها ببيانات تجريبية.</figcaption>
      </figure>
    </div>
  );
}

/** Every block with its picture; choosing one opens what it does and how to set it. */
export function BlockGallery() {
  const [group, setGroup] = useState<BlockGroup | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const block = BLOCKS.find((b) => b.slug === open);
  const shown = BLOCKS.filter((b) => group === "all" || b.group === group);

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  return (
    <>
      <div className={styles.filters} role="group" aria-label="تصفية العناصر">
        {[{ id: "all" as const, label: "الكل" }, ...GROUPS].map((g) => (
          <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
            {g.label}
          </button>
        ))}
      </div>
      <ul className={styles.blocks}>
        {shown.map((b) => (
          <li key={b.slug}>
            <button type="button" onClick={() => setOpen(b.slug)} aria-haspopup="dialog">
              <BlockImage slug={b.slug} />
              <strong>{b.name}</strong>
              <span>{b.what}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="wk-block-title" onClose={() => setOpen(null)} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
        {block && (
          <div className={styles.dialogBody}>
            <button type="button" className={styles.dialogClose} onClick={() => dialog.current?.close()} aria-label="إغلاق">
              ✕
            </button>
            <BlockImage slug={block.slug} eager />
            <h3 id="wk-block-title">{block.name}</h3>
            <p>{block.what}</p>
            <h4>كيف تضبطه</h4>
            <ol>
              {block.how.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        )}
      </dialog>
    </>
  );
}

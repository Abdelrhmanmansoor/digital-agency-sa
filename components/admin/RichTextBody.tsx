"use client";

import { useRef, useState } from "react";
import { splitHtml, joinHtml, type HtmlDocument } from "@/lib/html-blocks";

/* محرر نص المقال: عرض منسّق يكتب فيه من جواله، وكتل لا تُعاد كتابتها إلا إن
   لمسها. كل كتلة تُحرَّر وحدها، وما لم يُلمس يبقى نصه الأصلي حرفيًا. */

const box: React.CSSProperties = {
  border: "1px solid var(--line)",
  borderRadius: 12,
  background: "var(--card)",
  overflow: "hidden",
};

const bar: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: 6,
  padding: 8,
  borderBottom: "1px solid var(--line)",
  background: "var(--cream, #f7f3ea)",
  position: "sticky",
  top: 0,
  zIndex: 2,
};

const tool: React.CSSProperties = {
  minWidth: 38,
  minHeight: 36,
  padding: "0 10px",
  borderRadius: 8,
  border: "1px solid var(--line)",
  background: "var(--card)",
  color: "var(--ink)",
  fontFamily: "inherit",
  fontSize: 13,
  fontWeight: 700,
  cursor: "pointer",
};

const blockStyle: React.CSSProperties = {
  padding: "10px 12px",
  fontSize: 15,
  lineHeight: 1.9,
  color: "var(--ink)",
  borderBottom: "1px dashed var(--line)",
  outline: "none",
};

export default function RichTextBody({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (next: string) => void;
  label?: string;
}) {
  /* المستند يُقرأ مرة عند الفتح. التعديل يحدّث الكتلة الملموسة وحدها، فما لم
     يُلمس يبقى كما دخل. */
  const docRef = useRef<HtmlDocument>(splitHtml(value));
  const [doc, setDoc] = useState<HtmlDocument>(docRef.current);
  const [mode, setMode] = useState<"formatted" | "raw">("formatted");
  const [raw, setRaw] = useState(value);
  const editRef = useRef<number | null>(null);

  const commitBlock = (index: number, html: string) => {
    const next: HtmlDocument = { gaps: doc.gaps, blocks: [...doc.blocks] };
    next.blocks[index] = html;
    setDoc(next);
    const joined = joinHtml(next);
    setRaw(joined);
    onChange(joined);
  };

  const exec = (command: string, argument?: string) => {
    const index = editRef.current;
    if (index === null) return;
    const el = document.querySelector<HTMLElement>(`[data-block="${index}"]`);
    el?.focus();
    document.execCommand(command, false, argument);
    if (el) commitBlock(index, el.innerHTML);
  };

  const switchTo = (next: "formatted" | "raw") => {
    if (next === "raw") {
      setRaw(joinHtml(doc));
      setMode("raw");
      return;
    }
    const parsed = splitHtml(raw);
    docRef.current = parsed;
    setDoc(parsed);
    setMode("formatted");
  };

  return (
    <div style={{ display: "grid", gap: 6 }}>
      {label && <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--muted)" }}>{label}</span>}
      <div style={box}>
        <div style={bar}>
          <button type="button" style={tool} onClick={() => switchTo(mode === "raw" ? "formatted" : "raw")}>
            {mode === "raw" ? "عرض منسّق" : "عرض الكود"}
          </button>
          {mode === "formatted" && (
            <>
              <button type="button" style={tool} onClick={() => exec("bold")} aria-label="عريض"><b>ب</b></button>
              <button type="button" style={tool} onClick={() => exec("italic")} aria-label="مائل"><i>م</i></button>
              <button type="button" style={tool} onClick={() => exec("formatBlock", "<h2>")}>عنوان</button>
              <button type="button" style={tool} onClick={() => exec("formatBlock", "<h3>")}>عنوان فرعي</button>
              <button type="button" style={tool} onClick={() => exec("insertUnorderedList")}>قائمة</button>
              <button type="button" style={tool} onClick={() => exec("insertOrderedList")}>مرقّمة</button>
              <button
                type="button"
                style={tool}
                onClick={() => {
                  const url = window.prompt("رابط (https://…)");
                  if (url) exec("createLink", url);
                }}
              >
                رابط
              </button>
              <button type="button" style={tool} onClick={() => exec("formatBlock", "<p>")}>فقرة</button>
            </>
          )}
        </div>

        {mode === "raw" ? (
          <textarea
            value={raw}
            onChange={(e) => {
              setRaw(e.target.value);
              onChange(e.target.value);
            }}
            spellCheck={false}
            style={{
              width: "100%",
              minHeight: 320,
              padding: 12,
              border: 0,
              outline: "none",
              resize: "vertical",
              fontFamily: "'Space Mono', monospace",
              fontSize: 13,
              lineHeight: 1.7,
              background: "var(--card)",
              color: "var(--ink)",
              boxSizing: "border-box",
            }}
          />
        ) : (
          <div>
            {doc.blocks.map((block, index) => (
              <div
                key={index}
                data-block={index}
                contentEditable
                suppressContentEditableWarning
                onFocus={() => {
                  editRef.current = index;
                }}
                onInput={(e) => commitBlock(index, (e.currentTarget as HTMLElement).innerHTML)}
                dangerouslySetInnerHTML={{ __html: block }}
                style={blockStyle}
              />
            ))}
            {doc.blocks.length === 0 && (
              <p style={{ margin: 0, padding: 14, fontSize: 13, color: "var(--muted)" }}>
                لا يوجد نص بعد. اكتب من «عرض الكود» أو ألصق نصًا.
              </p>
            )}
          </div>
        )}
      </div>
      <small style={{ fontSize: 11.5, color: "var(--muted)", lineHeight: 1.6 }}>
        كل فقرة كتلة مستقلة: ما لم تلمسه يبقى كما هو حرفيًا. «عرض الكود» يريك HTML كما سيُحفظ.
      </small>
    </div>
  );
}

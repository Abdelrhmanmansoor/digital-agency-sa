"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { BLOCKS } from "@/lib/wakalati/data";
import type { StoreReport } from "@/lib/wakalati/store-reader";
import styles from "./Wakalati.module.css";

export function CopyButton({ text, label = "نسخ", className }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button type="button" className={className ?? styles.copy} onClick={copy} aria-live="polite">
      {state === "done" ? "تم النسخ" : state === "failed" ? "انسخه يدويًا" : label}
    </button>
  );
}

/* ───────── Store reader ───────── */
const SUGGEST = ["logos", "portfolio", "testimonials", "faq", "brief"];

export function StoreReader() {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<StoreReport | null>(null);

  const read = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setReport(null);
    try {
      const res = await fetch("/api/wakalati-check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (res.ok) setReport(data as StoreReport);
      else setError(data.error || "تعذّرت القراءة.");
    } catch {
      setError("تعذّر الاتصال. تحقق من الإنترنت وحاول مرة أخرى.");
    }
    setBusy(false);
  };

  const names = (slugs: string[]) => slugs.map((s) => BLOCKS.find((b) => b.slug === s)?.name).filter(Boolean);
  const missing = report ? SUGGEST.filter((s) => !report.blocks.includes(s)) : [];

  return (
    <div className={styles.tool} id="reader">
      <h3>قارئ المتجر</h3>
      <p>الصق رابط متجرك لتعرف هل ثيم وكالتي مركّب عليه، وما العناصر المستخدمة وما الذي ينقصك.</p>
      <form className={styles.row} onSubmit={read}>
        <label className={styles.srOnly} htmlFor="wk-store">رابط المتجر</label>
        <input id="wk-store" dir="ltr" inputMode="url" autoComplete="url" placeholder="https://salla.sa/your-store" value={url} onChange={(e) => setUrl(e.target.value)} required />
        <button type="submit" disabled={busy}>{busy ? "نقرأ المتجر…" : "اقرأ المتجر"}</button>
      </form>
      <div aria-live="polite">
        {error && <p className={styles.bad}>{error}</p>}
        {report && (
          <div className={styles.report}>
            <p className={report.installed ? styles.verdictYes : styles.verdictNo}>
              {report.installed
                ? "ثيم وكالتي مركّب على هذا المتجر."
                : report.platform === "salla"
                  ? report.closed
                    ? "المتجر مغلق للصيانة، ولم نجد فيه ثيم وكالتي."
                    : "هذا متجر على سلة، لكنه يستخدم ثيمًا آخر."
                  : report.platform === "zid"
                    ? "هذا متجر على زد. ثيم وكالتي يعمل على سلة."
                    : "لم نجد في هذا الرابط متجرًا على سلة."}
            </p>
            <p className={styles.reportTitle}>
              <bdi>{report.title || report.host}</bdi>
            </p>
            {report.closed ? (
              <p>المتجر في وضع الصيانة الآن، لذلك لا تظهر عناصر الصفحة الرئيسية. أعد القراءة بعد فتحه.</p>
            ) : (
              report.installed && (
                <>
                  <h4>العناصر المستخدمة ({report.blocks.length})</h4>
                  <ul className={styles.tags}>{names(report.blocks).map((name) => <li key={name}>{name}</li>)}</ul>
                  {missing.length > 0 && (
                    <>
                      <h4>نقترح أن تضيف</h4>
                      <ul className={styles.tags}>{names(missing).map((name) => <li key={name}>{name}</li>)}</ul>
                    </>
                  )}
                </>
              )
            )}
            {report.platform !== "other" && !report.closed && (
              <ul className={styles.checks}>
                {report.checks.map((check) => (
                  <li key={check.label} data-ok={check.ok}>
                    <strong>{check.label}: {check.ok ? "جيد" : "يحتاج انتباهك"}</strong>
                    {!check.ok && <span>{check.tip}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────── Upload ───────── */
interface MediaSettings { ready: boolean; codeRequired: boolean; chunkBytes: number; imageMaxBytes: number; videoMaxBytes: number; types: string[] }

/** A GitHub file page (or raw link) as a fast link that opens in the store. */
export function cdnFromGitHub(input: string): string | null {
  const text = input.trim();
  const page = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/(?:blob|raw)\/([\w.-]+)\/([^?#\s]+)/.exec(text);
  const raw = /^https:\/\/raw\.githubusercontent\.com\/([\w.-]+)\/([\w.-]+)\/(?:refs\/heads\/)?([\w.-]+)\/([^?#\s]+)/.exec(text);
  const [, owner, repo, ref, path] = page ?? raw ?? [];
  return path ? `https://cdn.jsdelivr.net/gh/${owner}/${repo}@${ref}/${path}` : null;
}

export function Uploader({ help }: { help: string }) {
  const [settings, setSettings] = useState<MediaSettings | null>(null);
  const [code, setCode] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ url: string; mime: string } | null>(null);
  const [drag, setDrag] = useState(false);
  const [link, setLink] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/wakalati-media").then((r) => r.json()).then(setSettings).catch(() => setSettings(null));
  }, []);

  const upload = async (file?: File) => {
    if (!file || !settings || progress !== null) return;
    setError("");
    setResult(null);
    if (!settings.types.includes(file.type)) return setError("الصيغ المسموحة: MP4 وWebM للفيديو، وWebP وJPG وPNG وGIF وAVIF للصور.");
    const max = file.type.startsWith("video/") ? settings.videoMaxBytes : settings.imageMaxBytes;
    if (file.size > max) return setError(`حجم الملف ${(file.size / 1048576).toFixed(1)}MB، والحد ${Math.round(max / 1048576)}MB. قلّل المدة أو الجودة ثم أعد المحاولة.`);
    if (settings.codeRequired && !code.trim()) return setError("اكتب رمز الرفع الذي وصلك مع الثيم.");

    setProgress(0);
    try {
      const uploadId = crypto.randomUUID();
      const total = Math.ceil(file.size / settings.chunkBytes);
      const chunks: { sha: string; sig: string }[] = [];
      for (let index = 0; index < total; index++) {
        const res = await fetch("/api/wakalati-media/chunk", {
          method: "POST",
          headers: {
            "Content-Type": "application/octet-stream",
            "x-upload-id": uploadId,
            "x-chunk-index": String(index),
            "x-chunk-total": String(total),
            "x-file-size": String(file.size),
            "x-file-type": file.type,
            "x-access-code": code.trim(),
          },
          body: file.slice(index * settings.chunkBytes, (index + 1) * settings.chunkBytes),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        chunks.push(data);
        setProgress(Math.round(((index + 1) / (total + 1)) * 100));
      }
      const res = await fetch("/api/wakalati-media/finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uploadId, name: file.name, size: file.size, mime: file.type, code: code.trim(), chunks }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult({ url: data.url, mime: file.type });
    } catch (e) {
      setError((e instanceof Error && e.message) || "تعذّر الرفع. حاول مرة أخرى.");
    }
    setProgress(null);
  };

  const cdn = cdnFromGitHub(link);

  return (
    <div className={styles.tool} id="upload">
      <h3>أداة الرفع</h3>
      <p>ارفع فيديو أو صورة وخذ رابطًا ثابتًا تلصقه في أي عنصر من الثيم.</p>
      {settings?.ready && (
        <>
          {settings.codeRequired && (
            <div className={styles.row}>
              <label htmlFor="wk-code">رمز الرفع</label>
              <input id="wk-code" dir="ltr" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
            </div>
          )}
          <button
            type="button"
            className={styles.drop}
            data-drag={drag || undefined}
            disabled={progress !== null}
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); void upload(e.dataTransfer.files[0]); }}
          >
            <strong>{progress === null ? "اسحب الملف هنا أو اضغط للاختيار" : `جارٍ الرفع… ${progress}%`}</strong>
            <span>فيديو حتى {Math.round(settings.videoMaxBytes / 1048576)}MB، وصورة حتى {Math.round(settings.imageMaxBytes / 1048576)}MB</span>
            {progress !== null && <i style={{ inlineSize: `${progress}%` }} />}
          </button>
          <input ref={input} type="file" hidden accept={settings.types.join(",")} onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
          <p className={styles.note}>الملفات المرفوعة عامة ويمكن لأي شخص معه الرابط فتحها. لا ترفع ملفات خاصة.</p>
        </>
      )}
      <div aria-live="polite">
        {error && <p className={styles.bad}>{error}</p>}
        {result && (
          <div className={styles.report}>
            {result.mime.startsWith("video/") ? <video src={result.url} controls muted playsInline preload="metadata" /> : <img src={result.url} alt="الصورة المرفوعة" />}
            <div className={styles.row}>
              <input readOnly dir="ltr" value={result.url} aria-label="رابط الملف" onFocus={(e) => e.target.select()} />
              <CopyButton text={result.url} label="نسخ الرابط" />
            </div>
          </div>
        )}
      </div>

      {settings && (
        <details className={styles.more} open={!settings.ready}>
          <summary>لديك حساب GitHub؟ حوّل رابط ملفك إلى رابط سريع</summary>
          <ol>
            <li>افتح مستودعًا عامًا في حسابك، ثم Add file ← Upload files، وارفع الفيديو.</li>
            <li>افتح الملف بعد رفعه وانسخ رابط الصفحة.</li>
            <li>الصق الرابط هنا وخذ الرابط السريع.</li>
          </ol>
          <div className={styles.row}>
            <label className={styles.srOnly} htmlFor="wk-gh">رابط الملف في GitHub</label>
            <input id="wk-gh" dir="ltr" inputMode="url" placeholder="https://github.com/you/media/blob/main/video.mp4" value={link} onChange={(e) => setLink(e.target.value)} />
          </div>
          {link.trim() && !cdn && <p className={styles.bad}>هذا ليس رابط ملف في GitHub. افتح الملف نفسه ثم انسخ الرابط.</p>}
          {cdn && (
            <div className={styles.row}>
              <input readOnly dir="ltr" value={cdn} aria-label="الرابط السريع" onFocus={(e) => e.target.select()} />
              <CopyButton text={cdn} label="نسخ الرابط" />
            </div>
          )}
          {!settings.ready && (
            <p className={styles.note}>
              ليس لديك حساب؟ <a href={help} target="_blank" rel="noreferrer">أرسل لنا الملف على واتساب</a> ونرفعه لك.
            </p>
          )}
        </details>
      )}
    </div>
  );
}

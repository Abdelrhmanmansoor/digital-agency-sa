"use client";

import { useState } from "react";
import styles from "./LeadForm.module.css";
import { getWhatsAppLink } from "@/lib/utils";

type Lang = "ar" | "en";

const T = {
  ar: {
    name: "الاسم",
    email: "البريد الإلكتروني (اختياري)",
    phone: "رقم واتساب",
    store: "رابط متجرك أو موقعك (إن وجد)",
    need: "ما الذي تحتاجه؟",
    needs: ["تصميم متجر سلة", "تصميم متجر زد", "تعديل أو تحسين متجر قائم", "ثيم مخصص", "تحسين محركات البحث (SEO)", "موقع لمكتب محاماة", "دورة تصميم متاجر سلة", "أخرى"],
    message: "اكتب لنا باختصار عن مشروعك",
    send: "أرسل الطلب",
    sending: "جارٍ الإرسال...",
    ok: "وصلتنا رسالتك. للرد الأسرع أرسلها لنا على واتساب بضغطة واحدة:",
    waSend: "أرسل التفاصيل على واتساب",
    err: "تعذّر الإرسال من الموقع — أرسل نفس التفاصيل على واتساب وسنرد عليك فورًا:",
    wa: "أو تواصل عبر واتساب",
    note: "نستخدم بياناتك للرد على طلبك فقط.",
    waMsg: "مرحبًا، أرغب بالاستفسار عن خدماتكم.",
  },
  en: {
    name: "Name",
    email: "Email (optional)",
    phone: "WhatsApp number",
    store: "Your store or website link (if any)",
    need: "What do you need?",
    needs: ["Salla store design", "Zid store design", "Improve an existing store", "Custom theme", "SEO", "Law firm website", "Salla store design course", "Other"],
    message: "Tell us briefly about your project",
    send: "Send request",
    sending: "Sending...",
    ok: "We received your message. For the fastest reply, send it on WhatsApp in one tap:",
    waSend: "Send the details on WhatsApp",
    err: "The site could not send it — send the same details on WhatsApp and we will reply right away:",
    wa: "Or message us on WhatsApp",
    note: "We use your details only to reply to your request.",
    waMsg: "Hello, I'd like to ask about your services.",
  },
} as const;

export default function LeadForm({ locale, source = "contact" }: { locale: string; source?: string }) {
  const lang: Lang = locale === "ar" ? "ar" : "en";
  const t = T[lang];
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [waText, setWaText] = useState<string>("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    /* React clears currentTarget once the handler returns, and the reset
       below happens after an await, so the node is captured now. */
    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get("website")) return; // honeypot
    setState("sending");
    const lines = [
      `${t.need} ${f.get("need") ?? ""}`,
      f.get("store") ? `${t.store}: ${f.get("store")}` : "",
      `${t.phone}: ${f.get("phone") ?? ""}`,
      "",
      String(f.get("message") ?? ""),
      "",
      `[source: ${source}, ${locale}]`,
    ].filter((x, i) => x !== "" || i > 3);
    const hi = lang === "ar" ? `مرحبًا، أنا ${f.get("name") ?? ""}.` : `Hello, I'm ${f.get("name") ?? ""}.`;
    setWaText([hi, ...lines.slice(0, -2)].join("\n"));
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(f.get("name") ?? "").slice(0, 100),
          email: String(f.get("email") ?? "").slice(0, 200),
          phone: String(f.get("phone") ?? "").slice(0, 40),
          subject: String(f.get("need") ?? "lead"),
          message: lines.join("\n").slice(0, 4900) || "-",
        }),
      });
      setState(res.ok ? "ok" : "err");
      if (res.ok) {
        form.reset();
        /* A submitted lead is the one event worth reporting. GA4 and the Meta
           pixel only exist when their env vars are set, so both calls are
           optional and never throw. */
        const w = window as unknown as {
          gtag?: (...args: unknown[]) => void;
          fbq?: (...args: unknown[]) => void;
        };
        w.gtag?.("event", "generate_lead", { form_source: source, page_locale: locale });
        w.fbq?.("track", "Lead", { content_name: source });
      }
    } catch {
      setState("err");
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className={styles.row}>
        <label className={styles.field}><span>{t.name}</span><input name="name" required maxLength={100} autoComplete="name" /></label>
        <label className={styles.field}><span>{t.email}</span><input name="email" type="email" maxLength={200} autoComplete="email" /></label>
      </div>
      <div className={styles.row}>
        <label className={styles.field}><span>{t.phone}</span><input name="phone" type="tel" inputMode="tel" required minLength={8} maxLength={40} autoComplete="tel" dir="ltr" /></label>
        <label className={styles.field}><span>{t.need}</span>
          <select name="need" defaultValue={t.needs[0]}>{t.needs.map((n) => <option key={n}>{n}</option>)}</select>
        </label>
      </div>
      <label className={styles.field}><span>{t.store}</span><input name="store" type="text" maxLength={300} dir="ltr" /></label>
      <label className={styles.field}><span>{t.message}</span><textarea name="message" rows={4} required maxLength={3000} /></label>
      <div className={styles.hp} aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className={styles.actions}>
        <button className={styles.submit} type="submit" disabled={state === "sending"}>{state === "sending" ? t.sending : t.send}</button>
        <a className={styles.wa} href={getWhatsAppLink(t.waMsg)} target="_blank" rel="noopener noreferrer">{t.wa}</a>
      </div>
      <p className={styles.note}>{t.note}</p>
      <div role="status" aria-live="polite">
        {(state === "ok" || state === "err") && (
          <div className={state === "ok" ? styles.ok : styles.err}>
            <p style={{ margin: "0 0 12px" }}>{state === "ok" ? t.ok : t.err}</p>
            <a className={styles.submit} style={{ display: "inline-flex", textDecoration: "none" }} href={getWhatsAppLink(waText)} target="_blank" rel="noopener noreferrer">{t.waSend}</a>
          </div>
        )}
      </div>
    </form>
  );
}

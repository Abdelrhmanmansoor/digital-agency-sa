"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { answer, promptFor, type Reply } from "@/lib/wakalati/assistant";
import { CopyButton } from "./Tools";
import styles from "./Wakalati.module.css";

interface Message extends Partial<Reply> { id: number; from: "you" | "bot"; text: string; request?: string }

const KEY = "wakalati-chat";
const START = ["خلي الفوتر أسود والنص أبيض", "كيف أرفع فيديو؟", "حواف بطاقة المنتج 20", "كبّر شعارات العملاء على الجوال", "رتّب لي الرئيسية", "اخفِ زر المفضلة"];
const HELLO: Message = { id: 0, from: "bot", text: "أهلًا بك. اكتب ما تريد تغييره في متجرك وسأعطيك الكود جاهزًا، أو اسأل عن أي عنصر، أو الصق كودًا لأفحصه لك." };

/** A small copy of the theme's parts, so the code can be seen before it is used. */
const SAMPLE = `<style>
*{box-sizing:border-box}body{margin:0;font:15px/1.7 system-ui,sans-serif;background:#f6f7f9;color:#14161a}
.wk-header__bar{display:flex;align-items:center;gap:18px;margin:12px;padding:12px 18px;border-radius:18px;background:#fff}
.wk-header__bar b{margin-inline-end:auto}.wk-header__link{color:inherit;text-decoration:none;font-size:14px}.wk-header__cta{padding:6px 14px;border-radius:99px;background:#1d4ed8;color:#fff;font-size:13px}
.wk-hero__title{margin:12px;padding:34px 20px;border-radius:18px;background:#dbe6ff;font-size:28px;line-height:1.3}
.wk-marquee{padding:10px;background:#1d4ed8;color:#fff;text-align:center;font-size:14px}
.wk-sec{padding:24px 16px}.wk-sec__title{margin:0;font-size:24px;text-align:center}.wk-sec__subtitle{margin:4px 0 16px;text-align:center;color:#5c6470}
.logos{display:flex;justify-content:center;gap:28px;margin-bottom:20px}.wk-logos__img{height:44px;width:auto}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.wk-pc{position:relative;overflow:hidden;border-radius:14px;background:#fff;padding-bottom:12px}
.wk-pc>:not(.wk-pc__media,.wk-pc__badge,.wk-pc__wishlist){margin:8px 12px 0}.wk-pc__media{height:110px;background:linear-gradient(135deg,#c9d8ff,#eef3ff)}
.wk-pc__badge{position:absolute;top:10px;inset-inline-start:10px;padding:1px 9px;border-radius:99px;background:#dc2626;color:#fff;font-size:12px}
.wk-pc__wishlist{position:absolute;top:8px;inset-inline-end:10px;width:28px;height:28px;border:0;border-radius:50%;background:#fff}
.wk-pc__title{font-size:15px;line-height:1.5}.wk-pc__price{font-weight:700}.wk-pc__stars{color:#e59a00;font-size:12px}
.wk-btn,.wk-pc__btn--primary{display:block;border:0;border-radius:99px;background:#1d4ed8;color:#fff;font:inherit;font-size:14px;padding:8px 18px}.wk-pc__btn--primary{width:calc(100% - 24px)}.wk-btn{margin:18px auto 0}
.wk-pricing__card,.wk-faq__item{margin-top:14px;padding:14px;border-radius:14px;background:#fff}
.wk-footer{margin:12px;padding:20px;border-radius:18px;background:#e7eaf0}.wk-footer__heading{margin:0 0 6px;font-size:16px}.wk-footer p{margin:0}
.wk-wa__trigger{position:fixed;bottom:14px;inset-inline-end:14px;width:46px;height:46px;border:0;border-radius:50%;background:#25d366;color:#fff;font-size:20px}
</style>`;
const CARD = (title: string) => `<div class="wk-pc"><div class="wk-pc__media"></div><span class="wk-pc__badge">خصم 20%</span><button class="wk-pc__wishlist" aria-label="المفضلة">♡</button><h3 class="wk-pc__title">${title}</h3><div class="wk-pc__stars">★★★★★</div><div class="wk-pc__price">450 ر.س</div><button class="wk-pc__btn--primary">إضافة للسلة</button></div>`;
const TOP = `<header class="wk-header__bar"><b>وكالتك</b><a class="wk-header__link">الخدمات</a><a class="wk-header__link">أعمالنا</a><span class="wk-header__cta">تواصل</span></header>
<h1 class="wk-hero__title">علامة يتذكرها عملاؤك</h1><div class="wk-marquee">تصميم الهوية · المتاجر · الحملات</div>`;
const MIDDLE = `<section class="wk-sec"><h2 class="wk-sec__title">خدماتنا</h2><p class="wk-sec__subtitle">اختر ما يناسب مشروعك</p>
<div class="logos">${["%231d4ed8", "%23f59e0b", "%230f766e"].map((c) => `<img class="wk-logos__img" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='44'%3E%3Ccircle cx='22' cy='22' r='15' fill='${c}'/%3E%3Crect x='46' y='16' width='40' height='12' rx='6' fill='%2314161a'/%3E%3C/svg%3E">`).join("")}</div>
<div class="grid">${CARD("تصميم هوية")}${CARD("إدارة حملة")}</div><button class="wk-btn">كل الخدمات</button>
<div class="wk-pricing__card">باقة النمو</div><div class="wk-faq__item">كم مدة التنفيذ؟</div></section>`;
const FOOTER = `<footer class="wk-footer"><h3 class="wk-footer__heading">روابط مهمة</h3><p>من نحن · الأعمال · تواصل</p></footer>`;
const FLOAT = `<button class="wk-wa__trigger" aria-label="واتساب">✆</button>`;

/** The frame has no scripts to scroll with, so the changed part comes first. */
const markupFor = (css: string) =>
  (/wk-footer/.test(css) ? [FOOTER, TOP, MIDDLE] : /wk-(header|hero|marquee|wa__)/.test(css) || !css ? [TOP, MIDDLE, FOOTER] : [MIDDLE, TOP, FOOTER]).join("") + FLOAT;

export default function Assistant({ help }: { help: string }) {
  const [messages, setMessages] = useState<Message[]>([HELLO]);
  const [text, setText] = useState("");
  const [preview, setPreview] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (Array.isArray(saved) && saved.length) setMessages(saved);
    } catch {
      /* Private mode or a broken entry: start a fresh chat. */
    }
  }, []);

  useEffect(() => {
    if (!loaded.current) {
      loaded.current = true;
      return;
    }
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
    try {
      localStorage.setItem(KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      /* The chat still works without being saved. */
    }
  }, [messages]);

  const send = (value: string) => {
    const message = value.trim();
    if (!message) return;
    const last = messages[messages.length - 1];
    const reply = answer(message, last?.from === "bot" ? last.pending : undefined);
    const id = Date.now();
    setMessages((all) => [...all, { id, from: "you", text: message }, { ...reply, id: id + 1, from: "bot", request: message }]);
    if (reply.css) setPreview(reply.css);
    setText("");
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    send(text);
  };
  const clear = () => {
    setMessages([HELLO]);
    setPreview("");
  };

  /* The frame has no scripts and no access to this page (sandbox). */
  const frame = useMemo(
    () => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">${SAMPLE}<style>${preview.replace(/<\/?style/gi, "")}</style></head><body>${markupFor(preview)}</body></html>`,
    [preview]
  );
  const last = messages[messages.length - 1];

  return (
    <div className={styles.assistant}>
      <div className={styles.chat}>
        <div className={styles.chatHead}>
          <strong>مساعد وكالتي</strong>
          <span>مجاني وبدون رصيد</span>
          {messages.length > 1 && <button type="button" onClick={clear}>محادثة جديدة</button>}
        </div>
        <div className={styles.messages} ref={list} role="log" aria-live="polite" aria-label="المحادثة" tabIndex={0}>
          {messages.map((m) => (
            <div key={m.id} className={m.from === "you" ? styles.you : styles.bot}>
              <p>{m.text}</p>
              {m.setting && <p className={styles.path}>{m.setting}</p>}
              {m.issues && m.issues.length > 0 && (
                <ul className={styles.issues}>
                  {m.issues.map((issue) => (
                    <li key={issue.message} data-level={issue.level}>{issue.message}</li>
                  ))}
                </ul>
              )}
              {[m.css, m.js].filter((code): code is string => Boolean(code)).map((code) => (
                <div className={styles.code} key={code}>
                  <pre dir="ltr"><code>{code}</code></pre>
                  <div>
                    <CopyButton text={code} label="نسخ الكود" />
                    {code === m.css && preview !== code && <button type="button" className={styles.copy} onClick={() => setPreview(code)}>عرض في المعاينة</button>}
                  </div>
                </div>
              ))}
              {m.handoff && (
                <div className={styles.handoff}>
                  <CopyButton text={promptFor(m.request ?? "")} label="انسخ الطلب لأي ذكاء اصطناعي" />
                  <a href={`${help}${encodeURIComponent(`\n${(m.request ?? "").slice(0, 500)}`)}`} target="_blank" rel="noreferrer">أرسله لنا على واتساب</a>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className={styles.chips}>
          {(messages.length === 1 ? START : last?.from === "bot" ? last.chips ?? [] : []).map((chip) => (
            <button type="button" key={chip} onClick={() => send(chip)}>{chip}</button>
          ))}
        </div>
        <form className={styles.compose} onSubmit={submit}>
          <label className={styles.srOnly} htmlFor="wk-ask">رسالتك</label>
          <textarea
            id="wk-ask"
            rows={1}
            value={text}
            maxLength={6000}
            placeholder="مثال: خلي زر الشراء أخضر"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(text);
              }
            }}
          />
          <button type="submit" disabled={!text.trim()}>إرسال</button>
        </form>
      </div>
      <div className={styles.preview}>
        <div className={styles.chatHead}>
          <strong>المعاينة</strong>
          <span>نموذج مبسط من الثيم</span>
          {preview && <button type="button" onClick={() => setPreview("")}>إزالة الكود</button>}
        </div>
        <iframe title="معاينة الكود على نموذج من الثيم" sandbox="" srcDoc={frame} loading="lazy" />
      </div>
    </div>
  );
}

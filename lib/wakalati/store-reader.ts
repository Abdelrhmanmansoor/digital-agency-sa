/**
 * Reads the public home page of a store and says whether it runs the Wakalati
 * theme. The address comes from a visitor, so only https on the default port
 * and a public-looking name are accepted, every redirect is checked again, and
 * time and size are capped. A name pointed at a private machine still fails: the
 * connection needs a valid certificate for that name. Plain fetch, so it runs on
 * Cloudflare Workers as well as on Node.
 */
import { BLOCKS, THEME_MARKS } from "./data";

const MAX_BYTES = 1.5 * 1024 * 1024;
const TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 4;

export class ReadError extends Error {}

/** The address as a safe https URL, or null. Accepts "store.com" and "salla.sa/store". */
export function storeUrl(input: string): URL | null {
  const text = input.trim();
  if (!text || text.length > 300 || /\s/.test(text)) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (url.protocol === "http:") url.protocol = "https:";
  const host = url.hostname.toLowerCase();
  if (url.protocol !== "https:" || url.port || url.username || url.password) return null;
  /* A name that ends in letters: addresses such as 127.0.0.1 or [::1] never pass. */
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*\.(xn--[a-z0-9-]+|[a-z]{2,})$/.test(host)) return null;
  if (/\.(local|localhost|internal|test|example|invalid|lan|home|corp)$/.test(host)) return null;
  url.hash = "";
  return url;
}

async function get(url: URL, signal: AbortSignal): Promise<{ status: number; location?: string; body: string }> {
  const res = await fetch(url, {
    redirect: "manual",
    cache: "no-store",
    signal,
    headers: { "User-Agent": "Mozilla/5.0 (compatible; WakalatiThemeReader/1.0)", Accept: "text/html", "Accept-Language": "ar" },
  });
  const location = res.headers.get("location");
  if (res.status >= 300 && res.status < 400 && location) {
    await res.body?.cancel();
    return { status: res.status, location, body: "" };
  }
  const reader = res.body?.getReader();
  const decoder = new TextDecoder();
  let body = "";
  let size = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    body += decoder.decode(value, { stream: true });
    if (size > MAX_BYTES) {
      await reader.cancel();
      break;
    }
  }
  return { status: res.status, body };
}

export async function fetchStore(start: URL): Promise<{ html: string; url: URL }> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let res;
    try {
      res = await get(url, signal);
    } catch {
      throw new ReadError("تعذّر فتح المتجر. تأكد من الرابط وأنه يعمل في المتصفح.");
    }
    if (res.location) {
      const next = storeUrl(new URL(res.location, url).href);
      if (!next) throw new ReadError("الرابط يحوّل إلى عنوان غير مسموح.");
      url = next;
      continue;
    }
    if (res.status >= 400) throw new ReadError(`المتجر ردّ بالرمز ${res.status}. جرّب رابط الصفحة الرئيسية.`);
    return { html: res.body, url };
  }
  throw new ReadError("الرابط يحوّل أكثر من اللازم.");
}

export interface StoreReport {
  host: string;
  title: string;
  platform: "salla" | "zid" | "other";
  installed: boolean;
  /** The store shows its maintenance page, so the home page cannot be read. */
  closed: boolean;
  /** Theme blocks found on the home page (slugs). */
  blocks: string[];
  checks: { ok: boolean; label: string; tip: string }[];
}

const decode = (text: string) =>
  text.replace(/&(amp|lt|gt|quot|#39|#x27);/g, (all, name) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", "#x27": "'" })[name as string] ?? all);

const meta = (html: string, name: string) => {
  const tag = new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*>`, "i").exec(html)?.[0] ?? "";
  return decode(/content=["']([^"']*)["']/i.exec(tag)?.[1] ?? "").trim();
};

/** What the page's HTML shows. Pure, so it can be tested with sample pages. */
export function readStore(html: string, url: URL): StoreReport {
  const has = (mark: string) => html.includes(mark) && new RegExp(`(^|[^\\w-])${mark}(?![a-z0-9])`).test(html);
  const installed = THEME_MARKS.filter(has).length >= 4;
  const platform = /cdn\.(assets\.)?salla\.(sa|network)|twilight|window\.salla/i.test(html) ? "salla" : /zid\.store|cdn\.zid\.sa/i.test(html) ? "zid" : "other";
  /* Every block of the theme opens with its own section, even before its content loads. */
  const sections = new Set([...html.matchAll(/\bwkl-block--([a-z-]+)/g)].map((m) => m[1]));
  const blocks = installed ? BLOCKS.filter((b) => sections.has(b.section ?? b.slug)).map((b) => b.slug) : [];
  const title = decode(/<title[^>]*>([^<]*)/i.exec(html)?.[1] ?? "").trim().slice(0, 140);
  const description = meta(html, "description");
  return {
    host: url.hostname,
    title,
    platform,
    installed,
    closed: /store-maintenance-page/.test(html),
    blocks,
    checks: [
      { ok: title.length >= 15 && title.length <= 65, label: "عنوان المتجر في جوجل", tip: "الأفضل من 15 إلى 65 حرفًا، وفيه نشاطك لا اسمك فقط." },
      { ok: description.length >= 50, label: "وصف المتجر في جوجل", tip: "اكتب وصفًا من سطرين في إعدادات تحسين محركات البحث في سلة." },
      { ok: Boolean(meta(html, "og:image")), label: "صورة المشاركة", tip: "تظهر عند إرسال رابط متجرك في واتساب والشبكات." },
      { ok: /wa\.me|whatsapp|wk-wa/i.test(html), label: "واتساب ظاهر للعميل", tip: "أضف رقم واتساب في بيانات المتجر أو فعّل زر واتساب من الثيم." },
    ],
  };
}

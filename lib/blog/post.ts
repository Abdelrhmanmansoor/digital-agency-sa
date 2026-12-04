import type { Article, ClusterId } from "./types";

/* Compact authoring format for the long-tail articles. A post is a short
   intro, a list of [heading, body] sections, and one service link. Body text
   lines starting with "- " become a bulleted list. The helper builds the HTML
   the article page already renders, so these posts look like the rest. */

type Sec = [string, string];

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/* Bodies may carry <a> links written by hand; everything else is plain text. */
const inline = (t: string) => t.replace(/&(?!amp;)/g, "&amp;");

function block(body: string) {
  const out: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) out.push(`<ul>${list.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`);
    list = [];
  };
  for (const line of body.split("\n").map((l) => l.trim()).filter(Boolean)) {
    if (line.startsWith("- ")) list.push(line.slice(2));
    else {
      flush();
      out.push(`<p>${inline(line)}</p>`);
    }
  }
  flush();
  return out.join("");
}

export function post(o: {
  id: string;
  cluster: ClusterId;
  date: string;
  titleAr: string;
  titleEn: string;
  excerptAr: string;
  excerptEn: string;
  kwAr: string[];
  kwEn: string[];
  intro: string;
  sections: Sec[];
  svc: [string, string];
  en: string;
}): Article {
  const contentAr =
    `<p>${inline(o.intro)}</p>` +
    o.sections.map(([h, b]) => `<h2>${esc(h)}</h2>${block(b)}`).join("") +
    `<p>${"إن أردت أن نطبّق هذا على متجرك، "}<a href="${o.svc[0]}">${esc(o.svc[1])}</a> أو <a href="/ar/contact">تواصل معنا</a> وأرسل رابط متجرك.</p>`;
  const contentEn = `<p>${esc(o.en)}</p><p>If you want this applied to your store, <a href="/en/contact">get in touch</a> with your store link.</p>`;
  return {
    id: o.id,
    cluster: o.cluster,
    titleAr: o.titleAr,
    titleEn: o.titleEn,
    excerptAr: o.excerptAr,
    excerptEn: o.excerptEn,
    date: o.date,
    readTime: 4,
    contentAr,
    contentEn,
    keywordsAr: o.kwAr,
    keywordsEn: o.kwEn,
  };
}

/* ═══════════════════════════════════════════════════════════════════════════
   SERVICE PAGES — the questions a buyer asks before ordering, answered from
   the product's own data.

   Every answer below is built from a field that already ships on the page
   (features, price, deliveryDays, isMonthly) or from a policy the site states
   elsewhere (first instalment, phased payments, the platform subscription
   being separate). Nothing is asserted that the store cannot back up: no
   delivery promises beyond the published timeline, no results, no counts.

   The same pairs feed the FAQPage structured data on the page, so what a
   search result shows is exactly what a visitor reads.
═══════════════════════════════════════════════════════════════════════════ */

import { ARTICLES, type Article, type ClusterId } from "./articles";
import type { Product } from "./store-data";

export type Lang = "ar" | "en" | "fr";
export type QA = [question: string, answer: string];

/* Which blog clusters speak to which kind of service. A merchant reading a
   theme page is asking design questions; one reading an integrations page is
   asking payment and shipping questions. */
const CATEGORY_CLUSTERS: Record<Product["category"], ClusterId[]> = {
  store: ["design", "start"],
  integrations: ["payments", "shipping"],
  marketing: ["marketing", "seo"],
  development: ["orders", "start"],
};

const DAYS = (n: number, lang: Lang) =>
  lang === "ar" ? `${n} ${n >= 3 && n <= 10 ? "أيام" : "يومًا"}` : `${n} ${lang === "fr" ? "jours" : "days"}`;

const money = (n: number) => n.toLocaleString("en-US");

export function serviceFaq(p: Product, lang: Lang): QA[] {
  const name = lang === "ar" ? p.nameAr : p.nameEn;
  const features = p.features.map((f) => (lang === "ar" ? f.ar : f.en));
  const timeline = p.isMonthly ? null : DAYS(p.deliveryDays, lang);

  if (lang === "ar") {
    const items: QA[] = [
      [
        `ما الذي يشمله ${name}؟`,
        `يشمل: ${features.join("، ")}. أي عمل خارج هذه القائمة يُسعَّر منفصلًا ويُتفق عليه قبل البدء.`,
      ],
    ];
    if (timeline) {
      items.push([
        "كم يستغرق التنفيذ؟",
        `المدة المعلنة لهذا المنتج ${timeline}، وتبدأ من تاريخ اعتماد النطاق وسداد الدفعة الأولى، لا من تاريخ أول رسالة.`,
      ]);
    } else {
      items.push([
        "كيف يعمل الاشتراك الشهري؟",
        `اشتراك شهري متجدد بسعر ${money(p.price)} ر.س شهريًا، ويبدأ من تاريخ اعتماد النطاق. يمكن إيقافه في نهاية أي شهر.`,
      ]);
    }
    items.push(
      [
        "كيف أطلب ومتى أدفع؟",
        "الطلب يبدأ برسالة واتساب مكتوب فيها اسم المنتج وسعره، فنرد بتأكيد النطاق، ثم عقد وفاتورة رسمية. تدفع دفعة أولى فقط، والباقي على مراحل بعد مراجعتك لكل مرحلة.",
      ],
      [
        "هل السعر المعلن نهائي؟",
        "السعر المعلن نقطة بداية للنطاق المكتوب في هذه الصفحة. لو احتاج مشروعك نطاقًا أكبر — صفحات أو منتجات أو لغات إضافية — نراجع التفاصيل ونرسل عرضًا واضحًا قبل البدء، ولا يبدأ أي عمل قبل موافقتك على العرض.",
      ],
      [
        "ما الذي لا يشمله السعر؟",
        "اشتراك سلة أو زد نفسه يُدفع للمنصة مباشرة وهو منفصل عن أجر التصميم، وأي خدمة خارج النطاق (تصوير، إعلانات مدفوعة، كتابة محتوى، ثيمات مدفوعة) تُسعَّر على حدة.",
      ],
    );
    return items;
  }

  const items: QA[] = [
    [
      `What does ${name} include?`,
      `It covers: ${features.join("; ")}. Anything outside that list is quoted separately and agreed before work starts.`,
    ],
  ];
  if (timeline) {
    items.push([
      "How long does it take?",
      `The published timeline for this service is ${timeline}, counted from the moment the scope is approved and the first payment is made, not from the first message.`,
    ]);
  } else {
    items.push([
      "How does the monthly plan work?",
      `It is a monthly plan at ${money(p.price)} SAR per month, starting when the scope is approved. You can stop it at the end of any month.`,
    ]);
  }
  items.push(
    [
      "How do I order, and when do I pay?",
      "Every order starts with a WhatsApp message that already carries the service name and price. We reply confirming the scope, then send a contract and a proper invoice. You pay a first instalment only; the rest is phased as you review each stage.",
    ],
    [
      "Is the listed price final?",
      "The listed price is the starting point for the scope described on this page. If your project needs more — extra pages, products or languages — we review it and send a clear quote first. No work starts before you approve it.",
    ],
    [
      "What is not included?",
      "The Salla or Zid subscription itself is paid to the platform directly and is separate from the design fee. Anything outside the scope (photography, paid ads, copywriting, paid themes) is priced on its own.",
    ],
  );
  return items;
}

/** Three recent articles from the clusters that match this service. */
export function relatedArticles(p: Product, limit = 3): Article[] {
  const clusters = CATEGORY_CLUSTERS[p.category] ?? ["start"];
  const inCluster = ARTICLES.filter((a) => clusters.includes(a.cluster));
  const rest = ARTICLES.filter((a) => !clusters.includes(a.cluster));
  return [...inCluster, ...rest].slice(0, limit);
}

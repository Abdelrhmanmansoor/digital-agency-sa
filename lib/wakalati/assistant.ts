/* The Wakalati assistant. It runs in the visitor's browser with written rules:
   no model, no key, no cost. It knows the theme's real class names, settings and
   blocks; it asks when something is missing and says so when it does not know. */
import { extractAllColors, extractDevice, extractSize, normalizeAr } from "@/lib/sidra-assistant/interpreter";
import { isSafe, validateCss, validateJs, type CodeIssue } from "@/lib/sidra-assistant/validator";
import { BLOCKS, FAQ, SIZES } from "./data";

export interface Part {
  key: string;
  label: string;
  words: string[];
  selector: string;
  /** The theme setting that does the same without code. */
  setting?: string;
}

/* The first match with the longest word wins, so "عنوان المنتج" beats "المنتج". */
export const PARTS: Part[] = [
  { key: "header", label: "الهيدر", words: ["الهيدر", "هيدر", "الناف بار", "شريط القائمه", "اعلي الصفحه", "header", "navbar"], selector: ".wk-header__bar", setting: "إعدادات الثيم ← الهيدر الرئيسي" },
  { key: "header-link", label: "روابط الهيدر", words: ["روابط الهيدر", "روابط القائمه", "كلام الهيدر", "خط الهيدر"], selector: ".wk-header__link", setting: "إعدادات الثيم ← الهيدر الرئيسي" },
  { key: "header-cta", label: "زر الهيدر", words: ["زر الهيدر", "زر التواصل في الهيدر"], selector: ".wk-header__cta", setting: "الهيدر الرئيسي ← زر التواصل" },
  { key: "footer", label: "الفوتر", words: ["الفوتر", "فوتر", "اسفل الصفحه", "footer"], selector: ".wk-footer", setting: "إعدادات الفوتر ← لون خلفية الفوتر" },
  { key: "footer-title", label: "عناوين الفوتر", words: ["عناوين الفوتر", "عنوان الفوتر"], selector: ".wk-footer__heading" },
  { key: "card", label: "بطاقة المنتج", words: ["بطاقه المنتج", "بطاقات المنتجات", "كارت المنتج", "كروت المنتجات", "بطاقات المنتج", "product card"], selector: ".wk-pc", setting: "إعدادات الثيم ← تصميم بطاقة المنتج" },
  { key: "card-image", label: "صورة المنتج", words: ["صوره المنتج", "صور المنتجات", "صوره البطاقه"], selector: ".wk-pc__media", setting: "تصميم بطاقة المنتج ← نسبة الصورة" },
  { key: "card-title", label: "اسم المنتج", words: ["اسم المنتج", "عنوان المنتج", "اسماء المنتجات"], selector: ".wk-pc__title", setting: "تصميم بطاقة المنتج ← أقصى عدد أسطر لاسم المنتج" },
  { key: "card-price", label: "سعر المنتج", words: ["سعر المنتج", "السعر", "الاسعار"], selector: ".wk-pc__price" },
  { key: "card-badge", label: "شارة الخصم", words: ["شاره الخصم", "شارات المنتج", "نسبه الخصم", "شاره المنتج"], selector: ".wk-pc__badge", setting: "تصميم بطاقة المنتج ← لون شارة الخصم" },
  { key: "card-heart", label: "زر المفضلة", words: ["زر المفضله", "المفضله", "القلب"], selector: ".wk-pc__wishlist", setting: "تصميم بطاقة المنتج ← إظهار زر المفضلة" },
  { key: "card-stars", label: "تقييم المنتج", words: ["تقييم المنتج", "النجوم", "التقييم"], selector: ".wk-pc__stars", setting: "تصميم بطاقة المنتج ← إظهار التقييم" },
  { key: "card-buy", label: "زر الشراء", words: ["زر الشراء", "اضافه للسله", "زر السله", "زر المنتج", "add to cart"], selector: ".wk-pc__btn--primary", setting: "تصميم بطاقة المنتج ← شكل الزر" },
  { key: "section-title", label: "عناوين الأقسام", words: ["عناوين الاقسام", "عنوان القسم", "عناوين الرييسيه", "العناوين"], selector: ".wk-sec__title", setting: "إعدادات الثيم ← عناوين الأقسام" },
  { key: "section-text", label: "وصف الأقسام", words: ["وصف القسم", "وصف الاقسام"], selector: ".wk-sec__subtitle" },
  { key: "section", label: "الأقسام", words: ["المسافه بين الاقسام", "المسافات بين الاقسام", "خلفيه الاقسام", "الاقسام", "السكاشن"], selector: ".wk-sec", setting: "الأشكال والمسافات ← المسافة بين الأقسام" },
  { key: "button", label: "الأزرار", words: ["الازرار", "كل الازرار", "الزرار", "buttons"], selector: ".wk-btn", setting: "الأشكال والمسافات ← شكل الأزرار" },
  { key: "hero-title", label: "عنوان السلايدر", words: ["عنوان السلايدر", "عنوان البانر", "نص السلايدر", "كلام السلايدر"], selector: ".wk-hero__title" },
  { key: "marquee", label: "الشريط المتحرك", words: ["الشريط المتحرك", "شريط الاعلانات"], selector: ".wk-marquee" },
  { key: "logos", label: "شعارات العملاء", words: ["شعارات العملاء", "الشعارات", "شعار العملاء", "الشركاء", "logos"], selector: ".wk-logos__img", setting: "عنصر الشعارات ← حجم الشعار داخل المربع" },
  { key: "whatsapp", label: "زر واتساب", words: ["زر واتساب", "الواتساب", "واتساب", "واتس", "whatsapp"], selector: ".wk-wa__trigger", setting: "إعدادات الثيم ← زر واتساب" },
  { key: "bottom-nav", label: "الشريط السفلي", words: ["الشريط السفلي", "شريط الجوال", "القايمه السفليه", "bottom bar"], selector: ".wk-bnav", setting: "إعدادات الثيم ← شريط التنقل السفلي" },
  { key: "drawer", label: "السلة الجانبية", words: ["السله الجانبيه", "نافذه السله"], selector: ".wk-drawer__panel" },
  { key: "quick-view", label: "نافذة العرض السريع", words: ["العرض السريع", "نافذه المعاينه", "المعاينه السريعه"], selector: ".wk-qv" },
  { key: "buybar", label: "شريط الطلب الثابت", words: ["شريط الطلب", "شريط الشراء"], selector: ".wk-buybar", setting: "صفحة المنتج ← إظهار شريط الطلب الثابت" },
  { key: "pricing", label: "بطاقات الأسعار", words: ["بطاقات الاسعار", "الباقات"], selector: ".wk-pricing__card" },
  { key: "faq", label: "الأسئلة الشائعة", words: ["الاسيله الشايعه", "الاسيله"], selector: ".wk-faq__item" },
];

type Need = "color" | "size";
interface Intent {
  key: string;
  label: string;
  words: string[];
  need?: Need;
  up?: string;
  down?: string;
  css: (value: string, second?: string) => string;
}

const TEXT_INSIDE = "color: inherit;";
export const INTENTS: Intent[] = [
  { key: "text", label: "لون النص", words: ["لون النص", "لون الخط", "لون الكلام", "لون الكتابه", "لون الروابط"], need: "color", css: (v) => `color: ${v};` },
  { key: "border", label: "لون الإطار", words: ["لون الاطار", "لون الحدود", "اطار", "حدود", "border"], need: "color", css: (v) => `border: 1px solid ${v};` },
  { key: "background", label: "لون الخلفية", words: ["لون الخلفيه", "خلفيه", "الخلفيه", "لون", "background"], need: "color", css: (v, second) => `background: ${v};${second ? `\n  color: ${second};` : ""}` },
  { key: "radius", label: "استدارة الحواف", words: ["حواف", "الحواف", "زوايا", "استداره", "مدور", "دايري", "radius"], need: "size", up: "24px", down: "6px", css: (v) => `border-radius: ${v};` },
  { key: "font", label: "حجم الخط", words: ["حجم الخط", "حجم النص", "الخط اكبر", "الخط اصغر", "حجم الكلام", "حجم العنوان", "font size"], need: "size", up: "1.35rem", down: "0.9rem", css: (v) => `font-size: ${v};` },
  { key: "space", label: "المسافات", words: ["المسافه", "المسافات", "مسافه", "فراغ", "الفراغات", "padding"], need: "size", up: "4rem", down: "1rem", css: (v) => `padding-block: ${v};` },
  { key: "size", label: "الحجم", words: ["حجم", "كبر", "صغر", "تكبير", "تصغير", "ارتفاع"], need: "size", up: "6rem", down: "2.5rem", css: (v) => `height: ${v};` },
  { key: "hide", label: "إخفاء", words: ["اخفاء", "اخفي", "اخف", "شيل", "احذف", "الغي", "امسح", "hide", "remove"], css: () => "display: none;" },
  { key: "shadow", label: "ظل خفيف", words: ["ظل", "شادو", "shadow"], css: () => "box-shadow: 0 18px 40px -24px rgb(15 23 42 / 0.35);" },
  { key: "flat", label: "بدون ظل", words: ["بدون ظل", "شيل الظل", "الغي الظل"], css: () => "box-shadow: none;" },
  { key: "bold", label: "خط عريض", words: ["خط عريض", "بولد", "عريض", "bold"], css: () => "font-weight: 800;" },
  { key: "hover", label: "حركة عند المرور", words: ["عند المرور", "مرور الموشر", "الماوس", "هوفر", "حركه", "تاثير", "hover"], css: () => "" },
];

/* Parts whose "bigger / smaller" means the letters, not the box. */
const TEXT_PARTS = new Set(["header-link", "footer-title", "card-title", "card-price", "card-badge", "section-title", "section-text", "hero-title", "button", "card-buy", "header-cta"]);
const UP = ["كبر", "اكبر", "زود", "وسع", "زياده", "تكبير"];
const DOWN = ["صغر", "اصغر", "قلل", "قرب", "تصغير", "ضيق"];

export interface Pending { part?: string; intent?: string; color?: string; second?: string; size?: string; device: "all" | "mobile" | "desktop"; up?: boolean; down?: boolean }
export interface Reply {
  text: string;
  /** Path of the setting that does it without code. */
  setting?: string;
  css?: string;
  js?: string;
  issues?: CodeIssue[];
  chips?: string[];
  pending?: Pending;
  /** Offer the prompt for the visitor's own AI. */
  handoff?: boolean;
}

/* ───────── Answers ───────── */
interface Topic { words: string[]; text: string; setting?: string; chips?: string[] }

const TOPICS: Topic[] = [
  { words: ["ارفع فيديو", "رفع فيديو", "رابط الفيديو", "رابط فيديو", "استضافه الفيديو", "احط فيديو", "اضيف فيديو", "مركز الرفع"], text: "افتح «أداة الرفع» في هذه الصفحة واتبع خطواتها حتى تحصل على رابط الفيديو. بعدها الصقه في خانة «رابط الفيديو» داخل العنصر. الأفضل: MP4 بمقاس 1280×720، أقل من 18MB.", chips: ["ما مقاسات الصور؟"] },
  { words: ["مقاس الصور", "مقاسات الصور", "مقاس البانر", "مقاسات البنرات", "ابعاد الصور", "حجم الصوره المناسب"], text: SIZES.map(([name, size, tip]) => `${name}: ${size}. ${tip}.`).join("\n") },
  { words: ["اركب الثيم", "تركيب الثيم", "تثبيت الثيم", "اثبت الثيم", "ازاي اركب", "كيف اركب"], text: "من لوحة سلة: المتجر الإلكتروني ← تصميم المتجر ← متجر الثيمات، ثم اختر «وكالتي» وخصّصه قبل التفعيل. الخطوات الست كاملة في قسم «التركيب» في هذه الصفحة." },
  { words: ["لون المتجر", "لون الهويه", "الوان المتجر", "لون الثيم", "اللون الاساسي"], text: "اللون الأساسي والخط يُقرآن من إعدادات متجرك في سلة، والثيم يلوّن الأزرار والعناصر منهما تلقائيًا.", setting: "سلة ← تصميم المتجر ← إعدادات الهوية (اللون والخط)" },
  { words: ["الوضع الغامق", "الوضع الليلي", "دارك مود", "dark mode", "وضع داكن"], text: "يمكنك جعل المتجر غامقًا أو إضافة زر يبدّل به الزائر بنفسه.", setting: "إعدادات الثيم ← الهوية والخلفية ← وضع الألوان" },
  { words: ["دمج الهيدر", "مدمج مع السلايدر", "هيدر شفاف", "الهيدر فوق السلايدر", "الهيدر شفاف"], text: "اختر «مدمج مع السلايدر» ليظهر الهيدر فوق الصورة، أو «زجاجي عائم»، أو «شفاف». ارفع شعارًا فاتحًا إن كانت الصورة داكنة.", setting: "الهيدر الرئيسي ← طريقة ظهور الهيدر" },
  { words: ["تثبيت الهيدر", "الهيدر ثابت", "يثبت الهيدر"], text: "هذا خيار جاهز بدون كود، ومعه خيار يصغّر الهيدر أثناء النزول.", setting: "الهيدر الرئيسي ← تثبيت الهيدر أعلى الصفحة عند التمرير" },
  { words: ["الشعارات تتحرك", "تحريك الشعارات", "شعارات متحركه", "حرك الشعارات"], text: "افتح عنصر «الشعارات والشركاء» واختر «شريط متحرك» أو «صفّان يتحركان عكس بعض»، ثم اختر السرعة.", setting: "الشعارات والشركاء ← طريقة العرض" },
  { words: ["عدد المنتجات في الصف", "كم منتج في الصف", "حجم البطاقه", "حجم بطاقات المنتجات", "حجم الكروت"], text: "للرئيسية: صغير يعرض 5 في الصف، متوسط 4، كبير 3، كبير جدًا 2. وللتصنيفات خيار مستقل.", setting: "تصميم بطاقة المنتج ← منتجات الرئيسية على الكمبيوتر" },
  { words: ["عروض الكميه", "خصم الكميه", "شرايح الكميه", "اشتر 2"], text: "أنشئ عرض «جدول الخصومات» في سلة من التسويق ← العروض، ثم فعّل الشرائح من الثيم لتظهر بجانب زر الشراء.", setting: "إعدادات الثيم ← عروض الكمية" },
  { words: ["نافذه منبثقه", "بوب اب", "popup", "النافذه المنبثقه"], text: "نافذة ترحيب أو عرض بصورة وكود خصم وزر، وتختار متى تظهر وكم مرة.", setting: "إعدادات الثيم ← النافذة المنبثقة" },
  { words: ["صفحه التحميل", "اللودينج", "شاشه التحميل", "preloader"], text: "اختر شعارًا ينبض أو دائرة أو شريطًا أو فيديو. الأفضل للمبيعات تركها على «تلقائي» حتى لا ينتظر العميل.", setting: "إعدادات الثيم ← صفحة التحميل" },
  { words: ["المتجر بطيء", "سرعه المتجر", "اسرع المتجر", "الموقع بطيء", "تسريع"], text: "أكثر ما يبطئ المتجر هو الصور والفيديو. استخدم WebP أقل من 350KB، وفيديو أقل من 18MB، ومن 6 إلى 9 عناصر في الرئيسية، واحذف التطبيقات التي لا تستخدمها.", chips: ["ما مقاسات الصور؟"] },
  { words: ["ترتيب الرييسيه", "ارتب الصفحه", "ترتيب العناصر", "اي عناصر", "ابدا بايه", "ابدا من وين", "رتب لي", "رتب الرييسيه", "ارتب الرييسيه", "ترتيب جاهز"], text: "ترتيب مجرّب للوكالات: السلايدر، ثم الشعارات، ثم الخدمات، ثم الأعمال، ثم آراء العملاء، ثم الباقات، ثم نموذج الطلب. في قسم «ترتيبات جاهزة» أربعة نماذج يمكنك تجربتها." },
  { words: ["وين الصق", "فين احط الكود", "مكان الكود", "كيف اضيف css", "احط الكود فين", "css مخصص"], text: FAQ[2][1] },
  { words: ["بالعربي والانجليزي", "الانجليزيه", "لغه ثانيه", "ترجمه المتجر", "اللغه الانجليزيه"], text: "الثيم يدعم العربية والإنجليزية ويقلب الاتجاه تلقائيًا. فعّل اللغة من إعدادات سلة، ثم اكتب نصوص كل عنصر باللغتين من نفس الخانة." },
  { words: ["الاسعار كم", "كم سعر", "سعر الثيم", "اسعار الباقات", "الباقات كم"], text: "كل الأدوات هنا مجانية. وباقات التنفيذ تبدأ من 29 ر.س شهريًا، وتجد تفاصيلها في قسم «الباقات»." },
  { words: ["كلم الدعم", "تواصل معكم", "رقمكم", "الدعم الفني", "ابغي موظف"], text: "راسلنا على واتساب من زر «تواصل» في هذه الصفحة وسيرد عليك أحد من الفريق.", chips: [] },
];

/* ───────── Small, safe scripts ───────── */
const SCRIPTS: { words: string[]; label: string; code: string }[] = [
  {
    words: ["افتح الروابط في نافذه", "الروابط الخارجيه", "تبويب جديد", "نافذه جديده"],
    label: "فتح الروابط الخارجية في تبويب جديد",
    code: `document.addEventListener("click", function (event) {\n  var link = event.target.closest && event.target.closest("a[href^='http']");\n  if (!link || link.hostname === location.hostname) return;\n  link.target = "_blank";\n  link.rel = "noopener";\n});`,
  },
  {
    words: ["عنوان التبويب", "لما يخرج الزاير", "يرجع للمتجر"],
    label: "رسالة في عنوان التبويب عندما ينتقل الزائر لتبويب آخر",
    code: `var pageTitle = document.title;\ndocument.addEventListener("visibilitychange", function () {\n  if (document.hidden) {\n    pageTitle = document.title;\n    document.title = "ننتظرك 👋";\n  } else {\n    document.title = pageTitle;\n  }\n});`,
  },
];

/* ───────── Matching ───────── */
const has = (text: string, word: string) => {
  const w = normalizeAr(word);
  if (w.length <= 3) return ` ${text} `.includes(` ${w} `);
  return text.includes(w);
};
const longest = <T extends { words: string[] }>(text: string, list: T[]): T | undefined => {
  let best: T | undefined;
  let size = 0;
  for (const item of list) for (const word of item.words) if (word.length > size && has(text, word)) { best = item; size = word.length; }
  return best;
};

const DEVICE = { mobile: "@media (max-width: 767px)", desktop: "@media (min-width: 768px)" } as const;

/** One rule, scoped to the theme. "html body" lets it win over the theme's own rule without !important. */
export function buildCss(state: Pending): string {
  const part = PARTS.find((p) => p.key === state.part)!;
  const intent = INTENTS.find((i) => i.key === state.intent)!;
  const selector = `html body ${part.selector}`;
  const value = intent.need === "color" ? state.color! : state.size ?? (state.up ? intent.up! : intent.down!);
  let css: string;
  if (intent.key === "hover") {
    css = `${selector} {\n  transition: transform 0.3s ease;\n}\n\n${selector}:hover {\n  transform: translateY(-4px);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  ${selector}:hover {\n    transform: none;\n  }\n}`;
  } else {
    css = `${selector} {\n  ${intent.css(value, state.second)}\n}`;
    if ((intent.key === "background" && state.second) || intent.key === "text") css += `\n\n${selector} :is(a, p, h2, h3, h4, span) {\n  ${TEXT_INSIDE}\n}`;
    if (intent.key === "size" && part.key === "logos") css = `${selector} {\n  height: ${value};\n  width: auto;\n}`;
  }
  if (state.device !== "all") css = `${DEVICE[state.device]} {\n${css.replace(/^(?=.)/gm, "  ")}\n}`;
  return `/* وكالتي: ${intent.label} — ${part.label} */\n${css}`;
}

const COLOR_CHIPS = ["أسود", "أبيض", "كحلي", "#1d4ed8"];
const SIZE_CHIPS = ["8px", "16px", "24px", "32px"];

function finish(state: Pending): Reply {
  const part = PARTS.find((p) => p.key === state.part);
  const intent = INTENTS.find((i) => i.key === state.intent);
  if (!part) return { text: "أي جزء من المتجر تقصد؟", chips: ["الهيدر", "بطاقة المنتج", "زر الشراء", "عناوين الأقسام", "الفوتر", "زر واتساب"], pending: state };
  if (!intent) return { text: `ماذا تريد أن نغيّر في «${part.label}»؟`, chips: ["لون الخلفية", "لون النص", "الحواف", "حجم الخط", "المسافات", "إخفاء"], pending: state };
  if (intent.need === "color" && !state.color) return { text: `ما ${intent.label} الذي تريده في «${part.label}»؟ اكتب اسم اللون أو كوده.`, chips: COLOR_CHIPS, pending: state };
  if (intent.need === "size" && !state.size && !state.up && !state.down) return { text: `ما القيمة المناسبة لـ«${intent.label}» في «${part.label}»؟`, chips: SIZE_CHIPS, pending: state };
  const css = buildCss(state);
  const where = state.device === "mobile" ? " على الجوال فقط" : state.device === "desktop" ? " على الكمبيوتر فقط" : "";
  return {
    text: `${part.setting ? "راجع إعداد الثيم أولًا، فقد يغنيك عن الكود. وإن أردت الكود: " : ""}هذا الكود ${intent.key === "hide" ? "يخفي" : `يضبط ${intent.label} في`} «${part.label}»${where}. انسخه والصقه في CSS مخصص، ولو لم يعجبك احذفه ويرجع كل شيء كما كان.`,
    setting: part.setting,
    css,
    issues: validateCss(css),
  };
}

const looksLikeCss = (text: string) => /[.#a-z][^{}]*\{[^}]*:[^}]*\}?/i.test(text) && !/\b(function|const|let|var|=>)\b/.test(text);
const looksLikeJs = (text: string) => /\b(function|const|let|var|document|window|addEventListener)\b|=>/.test(text);

/** The visitor's message, and what was still open from the last one. */
export function answer(raw: string, pending?: Pending): Reply {
  const message = raw.trim().slice(0, 6000);
  if (!message) return { text: "اكتب طلبك وسأساعدك." };

  /* Pasted code: check it. */
  if (looksLikeJs(message) || looksLikeCss(message)) {
    const js = looksLikeJs(message);
    const issues = js ? validateJs(message) : validateCss(message);
    const safe = isSafe(issues);
    return {
      text: safe ? (issues.length ? "راجعت الكود. لا يوجد فيه خطر واضح، لكن انتبه لهذه الملاحظات:" : "راجعت الكود ولم أجد فيه مشكلة من التي أفحصها. جرّبه في المعاينة قبل النشر.") : "لا أنصح بإضافة هذا الكود إلى متجرك:",
      issues,
      handoff: true,
    };
  }

  const text = normalizeAr(message);
  const colors = extractAllColors(text);
  const size = extractSize(text) ?? undefined;
  const part = longest(text, PARTS);
  let intent = longest(text, INTENTS);
  const up = UP.some((w) => has(text, w));
  const down = DOWN.some((w) => has(text, w));
  /* A colour with no verb means the background, except on parts that are only letters. */
  if (!intent && colors.length) intent = INTENTS.find((i) => i.key === (part && TEXT_PARTS.has(part.key) && !["button", "card-buy", "header-cta", "card-badge"].includes(part.key) ? "text" : "background"));
  if (part && intent?.key === "background" && has(text, "لون") && !has(text, "خلفيه") && ["header-link", "footer-title", "card-title", "card-price", "section-title", "section-text", "hero-title"].includes(part.key)) intent = INTENTS.find((i) => i.key === "text");
  if (part && (intent?.key === "size" || (!intent && (up || down))) && TEXT_PARTS.has(part.key)) intent = INTENTS.find((i) => i.key === "font");
  if (!intent && (up || down)) intent = INTENTS.find((i) => i.key === "size");
  /* "الفوتر أسود والنص أبيض" is one request with two colours. */
  if (colors.length > 1 && intent?.key === "text") intent = INTENTS.find((i) => i.key === "background");

  /* The answer to the question we just asked. */
  if (pending) {
    const next: Pending = { ...pending };
    if (part && !pending.part) next.part = part.key;
    if (intent && !pending.intent) next.intent = intent.key;
    if (colors[0]) [next.color, next.second] = [colors[0], colors[1] ?? pending.second];
    if (size) next.size = size;
    if (up || down) [next.up, next.down] = [up, down];
    if (JSON.stringify(next) !== JSON.stringify(pending)) return finish(next);
  }

  const script = longest(text, SCRIPTS);
  if (script) return { text: `${script.label}. هذا كود JavaScript قصير يعمل بعد فتح الصفحة، ولا يلمس السلة أو الدفع. توفر خانة JavaScript يعتمد على باقتك في سلة.`, js: script.code, issues: validateJs(script.code) };

  const topic = longest(text, TOPICS);
  const topicWord = topic ? Math.max(...topic.words.filter((w) => has(text, w)).map((w) => w.length)) : 0;
  const partWord = part ? Math.max(...part.words.filter((w) => has(text, w)).map((w) => w.length)) : 0;
  const edits = Boolean(part && intent && (colors.length || size || up || down || !intent.need));
  if (topic && (!edits || topicWord > partWord + 4)) return { text: topic.text, setting: topic.setting, chips: topic.chips };

  const block = BLOCKS.find((b) => has(text, b.name)) ?? BLOCKS.find((b) => { const w = normalizeAr(b.name).split(" ").filter((x) => x.length > 4); return w.length > 1 && w.every((x) => text.includes(x)); });
  const asks = ["كيف", "ازاي", "ايش", "ايه", "وش", "ما هو", "شرح", "اشرح", "وين", "فين", "استخدم", "اضيف"].some((w) => has(text, w));
  if (block && (asks || !edits)) return { text: `«${block.name}»: ${block.what}\n${block.how.map((step, i) => `${i + 1}. ${step}`).join("\n")}` };

  if (part && asks && part.setting && !edits) return { text: `تجد كل خيارات «${part.label}» هنا، بدون كود.`, setting: part.setting };
  if (part || intent) {
    return finish({ part: part?.key, intent: intent?.key, color: colors[0], second: colors[1], size, device: extractDevice(text), up, down });
  }

  if (/^(السلام|سلام|هلا|مرحبا|اهلا|hi|hello)/.test(text)) return { text: "وعليكم السلام، أهلًا بك. اكتب لي ما تريد تغييره في متجرك، أو اسأل عن أي عنصر في الثيم.", chips: ["كيف أرفع فيديو؟", "غيّر لون زر الشراء", "رتّب لي الرئيسية"] };
  if (/(شكرا|مشكور|تسلم|يعطيك العافيه)/.test(text)) return { text: "العفو. متجرك يستاهل. لو احتجت أي تعديل آخر فأنا هنا." };

  return {
    text: "هذا الطلب خارج ما أعرفه، ولا أريد أن أعطيك كودًا عشوائيًا. أمامك طريقان مجانيان: انسخ الطلب الجاهز والصقه في أي ذكاء اصطناعي تستخدمه، وفيه أسماء أجزاء الثيم ليكتب الكود صحيحًا، أو أرسله لنا على واتساب.",
    handoff: true,
  };
}

/** A prompt for the visitor's own AI tool, with what it must know about the theme. */
export function promptFor(request: string): string {
  return `أنت خبير CSS لثيم «وكالتي» على منصة سلة.
الطلب: ${request.trim().slice(0, 2000)}

أجزاء الثيم وأسماؤها:
${PARTS.map((p) => `- ${p.label}: ${p.selector}`).join("\n")}

القواعد:
- اكتب CSS فقط ما لم أطلب غير ذلك، وابدأ كل محدِّد بـ html body.
- الثيم عربي من اليمين لليسار: استخدم الخصائص المنطقية مثل margin-inline وpadding-inline.
- المتغيرات المتاحة: --wkl-accent لون المتجر، --wkl-surface الخلفية، --wkl-text النص، --wkl-radius-lg الحواف.
- الجوال: @media (max-width: 767px).
- لا تستخدم !important، ولا تلمس السلة أو الدفع أو بيانات العملاء.
- اشرح لي في سطر واحد ماذا يفعل الكود.`;
}

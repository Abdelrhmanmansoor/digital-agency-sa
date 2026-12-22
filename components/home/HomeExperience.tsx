/* Server component. The homepage, rebuilt around one job: move a visitor from
   "who are these people" to a WhatsApp conversation in as few screens as the
   decision honestly needs.

   What was cut, and why: the platform chooser, the "who we fit" grid, the
   tools brand wall, the SIDRA feature block and the legal-sector bridge all
   answered questions a visitor was not asking yet. SIDRA and the legal page
   keep their own URLs and sit in the footer. Every figure left on the page is
   one the business can stand behind. */

import Image from "next/image";
import Link from "next/link";
import { HOME_FAQ } from "@/lib/home-faq";
import { STORE_PAY } from "@/lib/payments";
import { PRODUCTS } from "@/lib/store-data";
import { PROJECTS, RESULTS, liveShot } from "@/components/proposal/data";
import { getWhatsAppLink } from "@/lib/utils";
import { SERVICE_CATEGORIES } from "@/lib/categories";
import { MARKETS } from "@/lib/markets";
import HomeFaq from "./HomeFaq";
import CategorySlider from "./CategorySlider";
import AiPortfolio from "./AiPortfolio";
import WorkShowcase, { type ShowcaseItem } from "./WorkShowcase";
import { homeFeed } from "@/lib/ai-portfolio";
import styles from "./HomeExperience.module.css";

type Lang = "ar" | "en" | "fr";

const copy = {
  ar: {
    courseKicker: "دورة تدريبية",
    courseTitle: "تعلّم تصميم متاجر سلة، من المنصة إلى العميل.",
    courseLead: "دورة واحدة تغطي منصة سلة وتصميم المتجر والمنتجات والطلبات والمخزون والذكاء الاصطناعي واختيار الأسلوب والتعامل مع العميل.",
    coursePrices: "399 ر.س للمقعد · 649 ر.س لمقعدين معًا (توفير 149 ر.س)",
    courseCta: "تفاصيل الدورة والباقات",
    mkKicker: "أسواق الخليج",
    mkTitle: "نبني متاجر لتجار الخليج كله.",
    mkLead: "من الإمارات إلى عُمان: متجر مضبوط على عملتك وضريبتك وشحنك، على سلة أو زد.",
    catKicker: "التصنيفات",
    catTitle: "كل ما يحتاجه متجرك، في مكان واحد.",
    catLead: "اختر الخدمة لترى تفاصيلها وسعرها، أو اطلبها مباشرة على واتساب.",
    catView: "عرض المنتج",
    catAsk: "اطلب عبر واتساب",
    catMsg: "مرحبًا، أريد الاستفسار عن خدمة: ",
    catPrev: "السابق",
    catNext: "التالي",
    eyebrow: "وكالة رقمية للمتاجر والعلامات",
    promoTag: "عرض",
    promo: "خصم 50% على تصميم متجرك",
    promoMsg: "مرحبًا، أريد الاستفادة من عرض خصم 50% على تصميم متجري.",
    ticker: ["تصميم متاجر سلة", "تصميم متاجر زد", "ثيمات مخصصة", "هوية بصرية", "تحسين التحويل", "SEO للمتاجر", "إدارة الحملات"],
    title: ["متاجر تبيع،", "وعلامات لا تُنسى"],
    intro: "نصمم ونبني متاجر سلة وزد وهويات العلامات بعناية التفاصيل التي تمنح عميلك الثقة ليكمل الطلب.",
    primary: "ابدأ على واتساب",
    secondary: "شاهد بورتفوليو AI",
    builtOn: "نبني على",
    statement: "أكثر من 300 مشروع لعلامات سعودية وخليجية — بعقد وفاتورة ودعم بعد التسليم.",
    statementSide: "نختصر عليك الطريق: سعر معلن، مدة معلنة، وتواصل مباشر مع من ينفّذ.",
    servicesKicker: "الخدمات",
    servicesTitle: "أربع خدمات. كل واحدة بنطاق وسعر ومدة واضحة.",
    servicesLead: "السعر والمدة معلنين قبل ما نبدأ، وكل بند مكتوب في العرض — ما في مفاجآت في الفاتورة.",
    startHere: "نبدأ من هنا",
    from: "يبدأ من",
    perMonth: "/ شهريًا",
    sar: "ر.س",
    details: "التفاصيل",
    order: "اطلب الآن",
    more: "خدمات أخرى",
    workKicker: "أعمالنا",
    workTitle: "متاجر تعمل الآن.",
    workLead: "كل بطاقة تفتح الموقع الحقيقي — اللقطة من المتجر نفسه.",
    visit: "زيارة الموقع",
    proofKicker: "لماذا نحن",
    proofTitle: "الثقة لا تُكتب. تُبنى بالتفاصيل.",
    proof: [
      ["+300", "مشروع منجز"],
      ["60 د", "أقصى زمن للرد في أوقات العمل"],
      ["3", "منصات: سلة، زد، شوبيفاي"],
    ],
    pillars: [
      ["عقد وفاتورة رسمية", "نطاق مكتوب قبل البدء، وفاتورة لكل دفعة."],
      ["دفع على مراحل", "لا تدفع المبلغ كاملًا قبل أن ترى العمل."],
      ["دعم بعد التسليم", "نبقى معك بعد الإطلاق، لا نختفي بعد الدفعة الأخيرة."],
    ],
    resultsTitle: "أرقام من حملات أدرناها",
    processKicker: "طريقة العمل",
    processTitle: "ثلاث خطوات من أول رسالة إلى الإطلاق.",
    processLead: "تعرف في أي خطوة إنت، وإيش الجاي — من أول رسالة على واتساب إلى متجر جاهز للبيع.",
    process: [
      ["01", "محادثة", "ترسل لنا فكرتك على واتساب، ونرد بنطاق وسعر ومدة خلال ساعة."],
      ["02", "تنفيذ", "نصمم ونبني ونرسل لك المراحل لتراجعها قبل أي دفعة تالية."],
      ["03", "إطلاق", "نختبر رحلة الشراء كاملة، ونسلّم، ونبقى للدعم."],
    ],
    auditKicker: "ابدأ بلا التزام",
    auditTitle: "تحليل مجاني لمتجرك الحالي",
    auditBody: "نراجع السرعة ورحلة الشراء والسيو، ونرسل لك ملاحظات مرتبة حسب أثرها — خلال يومي عمل.",
    auditCta: "اطلب التحليل المجاني",
    faqKicker: "الأسئلة الشائعة",
    faqTitle: "إجابات مباشرة قبل أن نبدأ.",
    trust: ["عقد وفاتورة رسمية", "دفع على مراحل", "رد خلال ساعة"],
    readyKicker: "جاهز للبيع من أول يوم",
    readyTitle: "نسلّمك متجرًا مربوطًا بكل ما يحتاجه عميلك ليدفع.",
    readyLead: "الدفع والتقسيط والشحن والتتبع — نفعّلها ونختبرها بطلب حقيقي قبل التسليم، لا نتركها لك بعد الإطلاق.",
    readyPay: ["الدفع", "كل وسائل الدفع التي يثق بها العميل السعودي، مفعّلة ومختبرة."],
    readyBnpl: ["التقسيط", "4", "دفعات", "نفعّل تمارا وتابي في متجرك، فيكمل عميلك الطلب الكبير بدل أن يؤجله."],
    readyShip: ["الشحن", "شركات شحن مربوطة وأسعار مضبوطة حسب المدينة والوزن."],
    readyTrack: ["التتبع والتسويق", "بكسلات الإعلانات وتحليلات جوجل وربط Merchant Center، لتعرف من أين يأتي كل طلب."],
    ctaTitle: "متجرك القادم يبدأ برسالة.",
    ctaBody: "أرسل فكرتك أو رابط متجرك الحالي، ونرد عليك بنطاق وسعر ومدة واضحة خلال ساعة في أوقات العمل.",
    chatLabel: "أول رسالة",
    chatIn: "عندي متجر عبايات على سلة، وأبيه يبيع أكثر.",
    chatOut: "أرسل رابط المتجر، وأرد عليك بنطاق وسعر ومدة خلال ساعة في أوقات العمل.",
    chatFoot: "هذا اللي يصير أول ما ترسل — بدون نماذج ولا انتظار.",
    hello: "مرحبًا، أريد استشارة بخصوص مشروعي.",
    audit: "مرحبًا، أريد التحليل المجاني لمتجري. رابط المتجر: ",
    orderMsg: "مرحبًا، أريد طلب خدمة: ",
  },
  en: {
    courseKicker: "Training course",
    courseTitle: "Learn Salla store design, from the platform to the client.",
    courseLead: "One course covering the Salla platform, store design, products, orders, inventory, AI in the workflow, choosing the right approach, and handling the client.",
    coursePrices: "399 SAR per seat · 649 SAR for two seats (saving 149 SAR)",
    courseCta: "Course details and packages",
    mkKicker: "Gulf markets",
    mkTitle: "We build stores for merchants across the Gulf.",
    mkLead: "From the UAE to Oman: a store set to your currency, tax and shipping, on Salla or Zid.",
    catKicker: "Categories",
    catTitle: "Everything your store needs, in one place.",
    catLead: "Pick a service to see its details and price, or order it directly on WhatsApp.",
    catView: "View product",
    catAsk: "Ask on WhatsApp",
    catMsg: "Hello, I would like to ask about: ",
    catPrev: "Previous",
    catNext: "Next",
    eyebrow: "A digital agency for stores and brands",
    promoTag: "Offer",
    promo: "50% off your store design",
    promoMsg: "Hello, I would like to claim the 50% off store design offer.",
    ticker: ["Salla store design", "Zid store design", "Custom themes", "Brand identity", "Conversion optimization", "E-commerce SEO", "Paid campaigns"],
    title: ["Stores that sell,", "brands that stay"],
    intro: "We design and build Salla and Zid stores and brand identities with the kind of detail that gives your customer the confidence to complete the order.",
    primary: "Start on WhatsApp",
    secondary: "See the AI portfolio",
    builtOn: "We build on",
    statement: "300+ projects for Saudi and Gulf brands — each with a contract, an invoice and support after handover.",
    statementSide: "The short route: a published price, a published timeline, and a direct line to the people doing the work.",
    servicesKicker: "Services",
    servicesTitle: "Four services. Each with a clear scope, price and timeline.",
    servicesLead: "The price and the timeline are agreed before we start, and every item is written in the offer — no surprises on the invoice.",
    startHere: "Start here",
    from: "From",
    perMonth: "/ month",
    sar: "SAR",
    details: "Details",
    order: "Order now",
    more: "Other services",
    workKicker: "Work",
    workTitle: "Stores running right now.",
    workLead: "Every card opens the live site — the screenshot comes from the store itself.",
    visit: "Visit site",
    proofKicker: "Why us",
    proofTitle: "Trust is not written. It is built in the details.",
    proof: [
      ["300+", "Projects delivered"],
      ["< 1 hr", "Average reply time"],
      ["3", "Platforms: Salla, Zid, Shopify"],
    ],
    pillars: [
      ["Contract and invoice", "A written scope before we start, an invoice for every payment."],
      ["Phased payments", "You never pay in full before you have seen the work."],
      ["Support after handover", "We stay after launch rather than vanishing after the last payment."],
    ],
    resultsTitle: "Numbers from campaigns we ran",
    processKicker: "How we work",
    processTitle: "Three steps from first message to launch.",
    processLead: "You always know which step you are in and what comes next — from the first WhatsApp message to a store that sells.",
    process: [
      ["01", "Conversation", "Send us your idea on WhatsApp; we reply with scope, price and timeline within the hour."],
      ["02", "Build", "We design and build, sending each stage for your review before the next payment."],
      ["03", "Launch", "We test the full checkout, hand over, and stay on for support."],
    ],
    auditKicker: "No commitment",
    auditTitle: "A free audit of your current store",
    auditBody: "We review speed, the purchase journey and SEO, and send notes ranked by impact — within two working days.",
    auditCta: "Request the free audit",
    faqKicker: "FAQ",
    faqTitle: "Straight answers before we begin.",
    trust: ["Contract and invoice", "Phased payments", "Reply within the hour"],
    readyKicker: "Ready to sell on day one",
    readyTitle: "A store handed over wired to everything your customer needs to pay.",
    readyLead: "Payments, instalments, shipping and tracking — switched on and tested with a real order before handover, not left for you after launch.",
    readyPay: ["Payments", "Every method Saudi shoppers trust, live and tested."],
    readyBnpl: ["Instalments", "4", "payments", "We switch on Tamara and Tabby, so customers complete the big order instead of postponing it."],
    readyShip: ["Shipping", "Carriers connected and rates set by city and weight."],
    readyTrack: ["Tracking and marketing", "Ad pixels, Google Analytics and Merchant Center, so you know where every order comes from."],
    ctaTitle: "Your next store starts with a message.",
    ctaBody: "Send your idea or your current store link; we reply with a clear scope, price and timeline within the hour during working hours.",
    chatLabel: "First message",
    chatIn: "I have an abaya store on Salla and I want it to sell more.",
    chatOut: "Send me the store link and I'll come back with scope, price and timeline within the hour during working hours.",
    chatFoot: "This is what happens the moment you send — no forms, no waiting.",
    hello: "Hello, I would like a consultation about my project.",
    audit: "Hello, I would like the free store audit. Store URL: ",
    orderMsg: "Hello, I would like to order: ",
  },
  fr: {
    courseKicker: "Formation",
    courseTitle: "Apprenez le design de boutiques Salla, de la plateforme au client.",
    courseLead: "Une formation qui couvre la plateforme Salla, le design de la boutique, les produits, les commandes, le stock, l’IA, le choix de l’approche et la relation client.",
    coursePrices: "399 SAR par place · 649 SAR pour deux places (149 SAR d’économie)",
    courseCta: "Détails et formules",
    mkKicker: "Marchés du Golfe",
    mkTitle: "Des boutiques pour les marchands de tout le Golfe.",
    mkLead: "Des EAU à Oman : une boutique réglée sur votre devise, votre TVA et vos livraisons.",
    catKicker: "Catégories",
    catTitle: "Tout ce dont votre boutique a besoin, au même endroit.",
    catLead: "Choisissez un service pour voir détails et prix, ou commandez-le sur WhatsApp.",
    catView: "Voir le produit",
    catAsk: "Demander sur WhatsApp",
    catMsg: "Bonjour, je souhaite des informations sur : ",
    catPrev: "Précédent",
    catNext: "Suivant",
    eyebrow: "Agence digitale pour boutiques et marques",
    promoTag: "Offre",
    promo: "-50 % sur le design de votre boutique",
    promoMsg: "Bonjour, je souhaite profiter de l’offre -50 % sur le design de ma boutique.",
    ticker: ["Design Salla", "Design Zid", "Thèmes sur mesure", "Identité visuelle", "Optimisation de conversion", "SEO e-commerce", "Campagnes"],
    title: ["Des boutiques qui vendent,", "des marques qui restent"],
    intro: "Nous concevons des boutiques Salla et Zid et des identités de marque avec le soin du détail qui donne au client la confiance de commander.",
    primary: "Démarrer sur WhatsApp",
    secondary: "Voir le portfolio IA",
    builtOn: "Nous construisons sur",
    statement: "Plus de 300 projets pour des marques saoudiennes et du Golfe — avec contrat, facture et support après livraison.",
    statementSide: "Le chemin court : un prix affiché, un délai affiché, et un contact direct avec ceux qui réalisent.",
    servicesKicker: "Services",
    servicesTitle: "Quatre services. Chacun avec un périmètre, un prix et un délai clairs.",
    servicesLead: "Le prix et le délai sont fixés avant de commencer, chaque poste est écrit dans l'offre — sans surprise sur la facture.",
    startHere: "On commence ici",
    from: "Dès",
    perMonth: "/ mois",
    sar: "SAR",
    details: "Détails",
    order: "Commander",
    more: "Autres services",
    workKicker: "Réalisations",
    workTitle: "Des boutiques en ligne aujourd’hui.",
    workLead: "Chaque carte ouvre le site réel — la capture vient de la boutique elle-même.",
    visit: "Voir le site",
    proofKicker: "Pourquoi nous",
    proofTitle: "La confiance ne s’écrit pas. Elle se construit dans les détails.",
    proof: [
      ["300+", "Projets livrés"],
      ["< 1 h", "Délai de réponse moyen"],
      ["3", "Plateformes : Salla, Zid, Shopify"],
    ],
    pillars: [
      ["Contrat et facture", "Un périmètre écrit avant de commencer, une facture par paiement."],
      ["Paiement par étapes", "Vous ne payez jamais tout avant d’avoir vu le travail."],
      ["Support après livraison", "Nous restons après le lancement."],
    ],
    resultsTitle: "Chiffres de campagnes menées",
    processKicker: "Méthode",
    processTitle: "Trois étapes du premier message au lancement.",
    processLead: "Vous savez toujours où vous en êtes et ce qui suit — du premier message WhatsApp à une boutique qui vend.",
    process: [
      ["01", "Échange", "Envoyez votre idée sur WhatsApp ; réponse avec périmètre, prix et délai en une heure."],
      ["02", "Réalisation", "Nous concevons et construisons, chaque étape validée avant le paiement suivant."],
      ["03", "Lancement", "Nous testons tout le parcours d’achat, livrons et restons pour le support."],
    ],
    auditKicker: "Sans engagement",
    auditTitle: "Un audit gratuit de votre boutique",
    auditBody: "Vitesse, parcours d’achat et SEO, avec des notes classées par impact — sous deux jours ouvrés.",
    auditCta: "Demander l’audit gratuit",
    faqKicker: "FAQ",
    faqTitle: "Des réponses claires avant de commencer.",
    trust: ["Contrat et facture", "Paiement par étapes", "Réponse en une heure"],
    readyKicker: "Prête à vendre dès le premier jour",
    readyTitle: "Une boutique livrée, reliée à tout ce dont votre client a besoin pour payer.",
    readyLead: "Paiement, paiement fractionné, livraison et suivi — activés et testés avec une vraie commande avant la livraison.",
    readyPay: ["Paiement", "Tous les moyens de paiement de confiance en Arabie saoudite, actifs et testés."],
    readyBnpl: ["Paiement fractionné", "4", "versements", "Nous activons Tamara et Tabby : vos clients finalisent la grosse commande au lieu de la reporter."],
    readyShip: ["Livraison", "Transporteurs connectés, tarifs réglés par ville et par poids."],
    readyTrack: ["Suivi et marketing", "Pixels publicitaires, Google Analytics et Merchant Center, pour savoir d’où vient chaque commande."],
    ctaTitle: "Votre prochaine boutique commence par un message.",
    ctaBody: "Envoyez votre idée ou le lien de votre boutique ; réponse claire avec périmètre, prix et délai en une heure, aux heures ouvrées.",
    chatLabel: "Premier message",
    chatIn: "J'ai une boutique d'abayas sur Salla et je veux qu'elle vende plus.",
    chatOut: "Envoyez le lien de la boutique : je reviens avec périmètre, prix et délai en une heure, aux heures ouvrées.",
    chatFoot: "Voilà ce qui se passe dès l'envoi — sans formulaire, sans attente.",
    hello: "Bonjour, je souhaite une consultation pour mon projet.",
    audit: "Bonjour, je souhaite l’audit gratuit. URL de la boutique : ",
    orderMsg: "Bonjour, je souhaite commander : ",
  },
} as const;

/* The four flagship services, each backed by a real product in the store
   so the price and the timeline shown here are the ones the order uses. */
const FLAGSHIP = [
  {
    slug: "salla-store-setup",
    title: { ar: "متجر سلة أو زد كامل", en: "A complete Salla or Zid store", fr: "Boutique Salla ou Zid complète" },
    points: {
      ar: ["تصميم يبدأ من الجوال", "دفع وشحن وتقسيط مفعّل", "اختبار شراء حقيقي قبل التسليم"],
      en: ["Mobile-first design", "Payments, shipping and BNPL live", "Tested with a real purchase"],
      fr: ["Design mobile d’abord", "Paiement, livraison, BNPL actifs", "Testé avec un vrai achat"],
    },
  },
  {
    slug: "salla-custom-theme",
    title: { ar: "ثيم مخصص لعلامتك", en: "A theme made for your brand", fr: "Un thème à votre image" },
    points: {
      ar: ["واجهة لا تشبه غيرك", "صفحات منتج تبيع", "سرعة تحميل عالية"],
      en: ["A storefront like no other", "Product pages that sell", "Fast loading"],
      fr: ["Une vitrine unique", "Des fiches qui vendent", "Chargement rapide"],
    },
  },
  {
    slug: "brand-identity-design",
    title: { ar: "هوية بصرية متكاملة", en: "A complete brand identity", fr: "Identité visuelle complète" },
    points: {
      ar: ["شعار وألوان وخطوط", "دليل استخدام الهوية", "تطبيقات السوشيال والتغليف"],
      en: ["Logo, colour and type", "Brand guidelines", "Social and packaging applications"],
      fr: ["Logo, couleurs, typographie", "Charte graphique", "Déclinaisons réseaux et emballage"],
    },
  },
  {
    slug: "digital-marketing",
    title: { ar: "تسويق وإدارة حملات", en: "Marketing and campaigns", fr: "Marketing et campagnes" },
    points: {
      ar: ["Google وMeta وSnapchat وTikTok", "تقارير أسبوعية واضحة", "تحسين مستمر حسب البيانات"],
      en: ["Google, Meta, Snapchat, TikTok", "Clear weekly reports", "Continuous, data-led tuning"],
      fr: ["Google, Meta, Snapchat, TikTok", "Rapports hebdomadaires", "Optimisation continue"],
    },
  },
] as const;

/* What a handed-over store is already wired to. Payment marks are the
   site's own files; carriers and tools are set as words, not borrowed logos. */
const CARRIERS = ["SMSA", "Aramex", "J&T", "SPL", "RedBox"];
const TRACKING = ["GA4", "Meta Pixel", "Snap Pixel", "TikTok Pixel", "Merchant Center"];

const LAW_LINKS = [
  { href: "/solutions/legal/city/riyadh", ar: "الرياض", en: "Riyadh" },
  { href: "/solutions/legal/city/jeddah", ar: "جدة", en: "Jeddah" },
  { href: "/solutions/legal/city/dammam-khobar", ar: "الدمام والخبر", en: "Dammam & Khobar" },
  { href: "/solutions/legal/practice/labor-lawyer-website", ar: "محامي عمالي", en: "Labour law" },
  { href: "/solutions/legal/practice/commercial-lawyer-website", ar: "محامي تجاري", en: "Commercial" },
  { href: "/solutions/legal/practice/family-lawyer-website", ar: "أحوال شخصية", en: "Family law" },
];

const SECONDARY = ["product-import", "store-seo", "ai-product-photography", "landing-page-funnel", "custom-app-development", "automation-workflows", "social-media-management"];

const WORK = ["sadena", "waggy", "marent", "marfaalteeb", "oud1scent", "tafasil", "rikaz", "jogh", "essence", "lelast", "haraer", "jilanoud", "serdababaya"]
  .map((key) => PROJECTS.find((p) => p.key === key))
  .filter((p): p is (typeof PROJECTS)[number] => Boolean(p));

/* Logos that are dark-on-transparent read cleanly as one ink silhouette;
   the light ones are listed with `logoOnDark` and are skipped here. */
const LOGOS = PROJECTS.filter(
  (p) => p.logo && !p.logoOnDark && p.key !== "khayala" /* opaque black plate */ && /\/clients\/.+\.(png|svg)$/.test(p.logo)
);

const RESULT_EN: [string, string][] = [
  ["reach from one awareness campaign", "UAE · 2.19 AED per 1,000"],
  ["conversations with new customers", "UAE · 5.18 AED each"],
  ["engagements on a single post", "$0.009 each"],
];

/* Western digits throughout, as Saudi banks and fintechs set prices. */
function fmt(n: number) {
  return n.toLocaleString("en-US");
}

function daysLabel(n: number, lang: Lang) {
  if (lang === "ar") return `${n} ${n >= 3 && n <= 10 ? "أيام" : "يومًا"}`;
  return `${n} ${lang === "fr" ? "jours" : "days"}`;
}

export default function HomeExperience({ locale: rawLocale, showcase }: { locale: string; showcase?: ShowcaseItem[] }) {
  const lang = (rawLocale in copy ? rawLocale : "en") as Lang;
  const t = copy[lang];
  const faq = HOME_FAQ[lang] ?? HOME_FAQ.en;
  const arrow = lang === "ar" ? "←" : "→";
  const whatsapp = getWhatsAppLink(t.hello);
  const name = (p: (typeof PRODUCTS)[number]) => (lang === "ar" ? p.nameAr : p.nameEn);

  return (
    <div className={styles.site}>
      {/* ═══ HERO — the banner is the background; its cream floor runs
          straight into the page, so there is no edge between them ═══ */}
      {/* The banner is the first thing a visitor sees and the largest paint on
          the page. Without these the browser only finds it after the whole
          document has parsed, which cost 100-800 ms of discovery on a phone
          network. Both candidates are declared with their breakpoint so the
          browser fetches exactly the file the picture element will use. */}
      <link
        rel="preload"
        as="image"
        href="/opt/hero/hero-mobile-828.webp"
        imageSrcSet="/opt/hero/hero-mobile-828.webp 828w, /hero/hero-mobile.webp 1086w"
        imageSizes="100vw"
        media="(max-width: 760px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/opt/hero/hero-desktop-828.webp"
        imageSrcSet="/opt/hero/hero-desktop-828.webp 828w, /hero/hero-desktop.webp 1672w"
        imageSizes="100vw"
        media="(min-width: 761px)"
        fetchPriority="high"
      />
      <section className={styles.hero} data-own-spacing data-parallax>
        <picture className={styles.banner}>
          <source
            media="(max-width: 760px)"
            srcSet="/opt/hero/hero-mobile-828.webp 828w, /hero/hero-mobile.webp 1086w"
            sizes="100vw"
          />
          <img
            src="/opt/hero/hero-desktop-828.webp"
            srcSet="/opt/hero/hero-desktop-828.webp 828w, /hero/hero-desktop.webp 1672w"
            sizes="100vw"
            width={1672}
            height={941}
            alt={lang === "ar" ? "متجر إلكتروني بهوية سليمان على هاتف" : "A store built by Solimanx on a phone"}
            fetchPriority="high"
            decoding="async"
          />
        </picture>

        <div className={`${styles.shell} ${styles.heroInner}`}>
          <div className={styles.heroCopy}>
            <a href={getWhatsAppLink(t.promoMsg)} target="_blank" rel="noreferrer" className={styles.promo}>
              <b>{t.promoTag}</b>
              <span>{t.promo}</span>
              <i aria-hidden>{arrow}</i>
            </a>
            <p className={styles.eyebrow}>
              <span aria-hidden />
              {t.eyebrow}
            </p>
            <h1 className={styles.heroTitle}>
              {t.title[0].split(" ").map((w, i) => (
                <span key={`a${i}`}><span className={styles.word} style={{ "--i": i } as React.CSSProperties}>{w}</span>{" "}</span>
              ))}
              <br />
              <em>
                {t.title[1].split(" ").map((w, i, arr) => (
                  <span key={`b${i}`}><span className={styles.word} style={{ "--i": i + t.title[0].split(" ").length } as React.CSSProperties}>{w}</span>{i < arr.length - 1 ? " " : ""}</span>
                ))}
              </em>
            </h1>
            <p className={styles.lead}>{t.intro}</p>
            <div className={styles.heroActions}>
              <a href={whatsapp} target="_blank" rel="noreferrer" className="btn-primary">
                <span className={styles.dot} aria-hidden />
                {t.primary}
              </a>
              <a href="#ai-portfolio" className="btn-secondary">
                {t.secondary} <span aria-hidden>↓</span>
              </a>
            </div>
            <ul className={styles.trust}>
              {t.trust.map((item) => (
                <li key={item}>
                  <svg viewBox="0 0 16 16" aria-hidden width="14" height="14"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {item}
                </li>
              ))}
            </ul>
            <div className={styles.builtOn}>
              <span>{t.builtOn}</span>
              <Image src="/logos/salla.svg" alt="Salla" width={64} height={22} />
              <Image src="/logos/zid.svg" alt="Zid" width={48} height={22} />
            </div>
          </div>
        </div>
      </section>

      {/* ═══ AI PORTFOLIO — the work leads the page ═══ */}
      <AiPortfolio lang={lang} {...homeFeed(lang === "ar" ? "ar" : "en")} />

      <section className={styles.statementWrap} data-own-spacing>
        <div className={`${styles.shell} ${styles.statement}`}>
          <h2>{t.statement}</h2>
          <p>{t.statementSide}</p>
        </div>
      </section>

      {/* ═══ LOGOS ═══ */}
      <section className={styles.logos} aria-label={lang === "ar" ? "عملاؤنا" : "Clients"} data-own-spacing>
        <div className={styles.logoTrack}>
          {[...LOGOS, ...LOGOS].map((p, i) => (
            /* An SVG logo here carries its own opaque plate (see sq.svg). Multiply blending
               turned that plate into a bare grey square in the row, so it keeps its own
               background and is rounded to read as a deliberate dark logo tile. */
            <span key={`${p.key}-${i}`} className={styles.logo} data-plate={p.logo!.endsWith(".svg") || undefined} aria-hidden={i >= LOGOS.length || undefined}>
              <Image src={p.logo!} alt={i < LOGOS.length ? p.name : ""} width={140} height={56} />
            </span>
          ))}
        </div>
      </section>

      {/* ═══ CATEGORIES — the visual index; each opens its product or a
          WhatsApp conversation already naming the category ═══ */}
      <section id="categories" className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit} data-reveal>
            <div>
              <p className={styles.kicker}>{t.catKicker}</p>
              <h2>{t.catTitle}</h2>
            </div>
            <p>{t.catLead}</p>
          </div>
          <CategorySlider
            dir={lang === "ar" ? "rtl" : "ltr"}
            labels={{ prev: t.catPrev, next: t.catNext }}
            items={SERVICE_CATEGORIES.map((c) => {
              const title = c.title[lang];
              return {
                key: c.key,
                title,
                image: c.image,
                cta: `${c.product ? t.catView : t.catAsk} ${arrow}`,
                href: c.product ? `/${lang}/store/${c.product}` : getWhatsAppLink(`${t.catMsg}${title}`),
                external: !c.product,
              };
            })}
          />
        </div>
      </section>

      {/* ═══ SERVICES ═══ */}
      <section id="services" className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.head} data-reveal>
            <p className={styles.kicker}>{t.servicesKicker}</p>
            <h2>{t.servicesTitle}</h2>
            <p className={styles.headLead}>{t.servicesLead}</p>
          </div>

          <div className={styles.services}>
            {FLAGSHIP.map((item, i) => {
              const product = PRODUCTS.find((p) => p.slug === item.slug)!;
              return (
                <article key={item.slug} className={`${styles.service}${i === 0 ? ` ${styles.serviceFeatured}` : ""}`} data-spot data-reveal data-reveal-delay={String(i * 60)}>
                  {i === 0 && <span className={styles.serviceBadge}>{t.startHere}</span>}
                  <div className={styles.serviceTop}>
                    <span className={styles.serviceNum}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={styles.serviceDays}>
                      {product.isMonthly ? (lang === "ar" ? "اشتراك شهري" : lang === "fr" ? "Mensuel" : "Monthly") : daysLabel(product.deliveryDays, lang)}
                    </span>
                  </div>
                  <h3>{item.title[lang]}</h3>
                  <ul>
                    {item.points[lang].map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                  <div className={styles.servicePrice}>
                    <span>{t.from}</span>
                    <strong>
                      {fmt(product.price)} <small>{t.sar}</small>
                    </strong>
                    {product.isMonthly && <em>{t.perMonth}</em>}
                  </div>
                  <div className={styles.serviceActions}>
                    <a href={getWhatsAppLink(`${t.orderMsg}${name(product)}`)} target="_blank" rel="noreferrer" className={styles.serviceOrder}>
                      {t.order}
                    </a>
                    <Link href={`/${lang}/store/${product.slug}`} className={styles.serviceLink}>
                      {t.details} <span aria-hidden>{arrow}</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className={styles.secondary} data-reveal>
            <span>{t.more}</span>
            {SECONDARY.map((slug) => {
              const p = PRODUCTS.find((x) => x.slug === slug);
              if (!p) return null;
              return (
                <Link key={slug} href={`/${lang}/store/${slug}`}>
                  {name(p)}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ READY TO SELL — a bento of what the store ships wired to ═══ */}
      <section id="ready" className={`${styles.section} ${styles.readyWrap}`} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit} data-reveal>
            <div>
              <p className={styles.kicker}>{t.readyKicker}</p>
              <h2>{t.readyTitle}</h2>
            </div>
            <p>{t.readyLead}</p>
          </div>
          <div className={styles.bento}>
            <article className={`${styles.tile} ${styles.tileBnpl}`} data-spot data-reveal>
              <span className={styles.tileLabel}>{t.readyBnpl[0]}</span>
              <p className={styles.tileBig}>
                <strong>{t.readyBnpl[1]}</strong>
                <span>{t.readyBnpl[2]}</span>
              </p>
              <p>{t.readyBnpl[3]}</p>
              <div className={styles.chips}>
                <span>Tamara</span>
                <span>Tabby</span>
              </div>
            </article>
            <article className={styles.tile} data-spot data-reveal data-reveal-delay="60">
              <span className={styles.tileLabel}>{t.readyPay[0]}</span>
              <p>{t.readyPay[1]}</p>
              <div className={styles.payRow}>
                {STORE_PAY.map((l) => (
                  <span key={l.name}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.src} alt={l.name} style={{ height: l.h }} loading="lazy" />
                  </span>
                ))}
              </div>
            </article>
            <article className={styles.tile} data-spot data-reveal data-reveal-delay="120">
              <span className={styles.tileLabel}>{t.readyShip[0]}</span>
              <p>{t.readyShip[1]}</p>
              <div className={styles.chips}>
                {CARRIERS.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </article>
            <article className={styles.tile} data-spot data-reveal data-reveal-delay="180">
              <span className={styles.tileLabel}>{t.readyTrack[0]}</span>
              <p>{t.readyTrack[1]}</p>
              <div className={styles.chips}>
                {TRACKING.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ═══ TICKER — the services, set large, on a slow loop ═══ */}
      <section className={styles.ticker} aria-label={t.servicesKicker} data-own-spacing>
        <div className={styles.tickerTrack}>
          {[0, 1].map((k) => (
            <div key={k} className={styles.tickerRow} aria-hidden={k === 1 || undefined}>
              {t.ticker.map((w, i) => (
                <span key={w} className={i % 2 ? styles.tickerOutline : undefined}>
                  {w}
                  <i aria-hidden>✦</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ═══ WORK ═══ */}
      <section id="work" className={`${styles.section} ${styles.work}`} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit} data-reveal>
            <div>
              <p className={styles.kicker}>{t.workKicker}</p>
              <h2>{t.workTitle}</h2>
            </div>
            <div>
              <p>{t.workLead}</p>
              <Link href={"/" + lang + "/ai-media"} className={styles.aiWorkLink}>
                {{ ar: "شاهد معرض أعمال الذكاء الاصطناعي", en: "Explore the AI portfolio", fr: "Découvrir le portfolio IA" }[lang]} <span aria-hidden>↗</span>
              </Link>
            </div>
          </div>
          <WorkShowcase
            lang={lang}
            visit={t.visit}
            items={showcase ?? WORK.map((p) => ({ key: p.key, name: p.name, note: p.note, url: p.url, domain: p.domain, shot: liveShot(p), fallback: p.shot, noSeo: p.noSeo }))}
          />
        </div>
      </section>

      {/* ═══ PROOF — night section ═══ */}
      <section className={styles.night} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit} data-reveal>
            <div>
              <p className={styles.kicker}>{t.proofKicker}</p>
              <h2>{t.proofTitle}</h2>
            </div>
          </div>

          <div className={styles.stats}>
            {t.proof.map(([value, label]) => (
              <div key={label} data-reveal>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div className={styles.pillars}>
            {t.pillars.map(([title, body], i) => (
              <article key={title} data-spot data-reveal data-reveal-delay={String(i * 60)}>
                <span className={styles.pillarIcon} aria-hidden>
                  {["◆", "◇", "✦"][i]}
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>

          <div className={styles.results} data-reveal>
            <p>{t.resultsTitle}</p>
            <div>
              {RESULTS.slice(0, 3).map((r, i) => (
                <div key={r.value}>
                  <strong>{r.value}</strong>
                  <span>{lang === "ar" ? r.label : RESULT_EN[i][0]}</span>
                  <small>{lang === "ar" ? r.meta : RESULT_EN[i][1]}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ LAW FIRMS — the second audience, with its own landing pages ═══ */}
      <section className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.lawCard} data-reveal>
            <div>
              <p className={styles.kicker}>{lang === "ar" ? "للمحامين ومكاتب المحاماة" : lang === "fr" ? "Pour les avocats" : "For lawyers and law firms"}</p>
              <h2>{lang === "ar" ? "موقع لمكتبك يحوّل الباحث عن محامٍ إلى موعد استشارة." : lang === "fr" ? "Un site qui transforme une recherche d’avocat en rendez-vous." : "A site that turns a search for a lawyer into a booked consultation."}</h2>
              <p>{lang === "ar" ? "صفحة لكل تخصص ومدينة تترتب في جوجل، ملفات المحامين، وحجز استشارة على واتساب. باقات من 2,900 ر.س." : "A page per practice area and city that can rank, lawyer profiles, and WhatsApp booking. Packages from 2,900 SAR."}</p>
              <div className={styles.lawLinks}>
                {LAW_LINKS.map((l) => (
                  <Link key={l.href} href={`/${lang}${l.href}`}>{l[lang === "ar" ? "ar" : "en"]}</Link>
                ))}
              </div>
            </div>
            <div className={styles.lawActions}>
              <Link href={`/${lang}/solutions/legal`} className="btn-gold">
                {lang === "ar" ? "باقات مواقع المحامين" : "Law firm packages"} <span aria-hidden>{arrow}</span>
              </Link>
              <a href={getWhatsAppLink(lang === "ar" ? "مرحبًا، أنا محامٍ وأريد المراجعة المجانية لموقع مكتبي." : "Hello, I am a lawyer and would like the free site review.")} target="_blank" rel="noreferrer" className={styles.lawGhost}>
                {lang === "ar" ? "مراجعة مجانية لموقعك" : "Free site review"}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ GULF MARKETS — one landing page per country ═══ */}
      <section className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit} data-reveal>
            <div>
              <p className={styles.kicker}>{t.mkKicker}</p>
              <h2>{t.mkTitle}</h2>
            </div>
            <p>{t.mkLead}</p>
          </div>
          <div className={styles.markets}>
            {MARKETS.map((m, i) => (
              <Link key={m.slug} href={`/${lang}/markets/${m.slug}`} className={styles.market} data-spot data-reveal data-reveal-delay={String(i * 50)}>
                <span className={styles.marketCode}>{m.slug === "uae" ? "AE" : m.slug === "oman" ? "OM" : m.slug === "kuwait" ? "KW" : m.slug === "qatar" ? "QA" : "BH"}</span>
                <b>{m.name[lang === "ar" ? "ar" : "en"]}</b>
                <small>{m.cities[lang === "ar" ? "ar" : "en"].slice(0, 2).join(lang === "ar" ? " · " : " · ")}</small>
                <em>
                  {m.platforms.includes("zid") ? (lang === "ar" ? "سلة · زد" : "Salla · Zid") : lang === "ar" ? "سلة" : "Salla"}
                  <i aria-hidden>{arrow}</i>
                </em>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ TRAINING COURSE — one course, its own page ═══ */}
      <section className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.headSplit} data-reveal>
            <div>
              <p className={styles.kicker}>{t.courseKicker}</p>
              <h2>{t.courseTitle}</h2>
            </div>
            <p>{t.courseLead}</p>
          </div>
          <p className={styles.coursePrices} data-reveal>{t.coursePrices}</p>
          <Link href={`/${lang}/courses/salla-store-designer`} className="btn-gold" data-reveal>
            {t.courseCta} <span aria-hidden>{arrow}</span>
          </Link>
        </div>
      </section>

      {/* ═══ PROCESS ═══ */}
      <section id="process" className={styles.section} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.head} data-reveal>
            <p className={styles.kicker}>{t.processKicker}</p>
            <h2>{t.processTitle}</h2>
            <p className={styles.headLead}>{t.processLead}</p>
          </div>
          <ol className={styles.steps}>
            {t.process.map(([num, title, body], i) => (
              <li key={num} data-reveal data-reveal-delay={String(i * 80)}>
                <span>{num}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>

          <div className={styles.audit} data-spot data-reveal>
            <div>
              <p className={styles.kicker}>{t.auditKicker}</p>
              <h3>{t.auditTitle}</h3>
              <p>{t.auditBody}</p>
            </div>
            <a href={getWhatsAppLink(t.audit)} target="_blank" rel="noreferrer" className="btn-primary">
              {t.auditCta}
              <span aria-hidden>{arrow}</span>
            </a>
          </div>
        </div>
      </section>

      {/* ═══ FAQ ═══ */}
      <section id="faq" className={`${styles.section} ${styles.faq}`} data-own-spacing>
        <div className={`${styles.shell} ${styles.faqGrid}`}>
          <div data-reveal>
            <p className={styles.kicker}>{t.faqKicker}</p>
            <h2>{t.faqTitle}</h2>
          </div>
          <HomeFaq faq={faq} />
        </div>
      </section>

      {/* ═══ CLOSING CTA — the page ends on the one action it exists for ═══ */}
      <section className={styles.closing} data-own-spacing>
        <div className={styles.shell}>
          <div className={styles.closingCard} data-reveal>
            <div>
              <h2>{t.ctaTitle}</h2>
              <p>{t.ctaBody}</p>
              <ul className={styles.trust}>
                {t.trust.map((item) => (
                  <li key={item}>
                    <svg viewBox="0 0 16 16" aria-hidden width="14" height="14"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    {item}
                  </li>
                ))}
              </ul>
              <div className={styles.closingActions}>
                <a href={whatsapp} target="_blank" rel="noreferrer" className={styles.closingPrimary}>
                  <span className={styles.dot} aria-hidden />
                  {t.primary}
                </a>
                <a href={getWhatsAppLink(t.audit)} target="_blank" rel="noreferrer" className={styles.closingGhost}>
                  {t.auditCta} <span aria-hidden>{arrow}</span>
                </a>
              </div>
            </div>

            {/* The first exchange, drawn: the visitor sees exactly what happens
                after they tap, which is the one thing a WhatsApp-first studio
                can show that a form cannot. */}
            <aside className={styles.chat} aria-label={t.chatLabel} data-reveal="end">
              <p className={styles.chatLabel}>
                <span aria-hidden />
                {t.chatLabel}
              </p>
              <div className={styles.chatBody}>
                <p className={styles.chatIn}>{t.chatIn}</p>
                <p className={styles.chatOut}>{t.chatOut}</p>
              </div>
              <p className={styles.chatFoot}>{t.chatFoot}</p>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}

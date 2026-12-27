/* ═══════════════════════════════════════════════════════════════════════════
   ONE INFORMATION ARCHITECTURE
   The header, the mobile drawer, the footer and the search palette all read
   from this file. Before it existed each of those declared its own link list
   and they had already drifted apart — the homepage header offered six
   destinations, the inner-page header seven, the footer a different nine,
   and three of them pointed at anchors that no longer existed.
═══════════════════════════════════════════════════════════════════════════ */

export type Loc = "ar" | "en" | "fr";

type L3 = { ar: string; en: string; fr: string };

export interface NavLeaf {
  /** Locale-relative, e.g. "/store" or "/#services". `l()` prefixes it. */
  href: string;
  label: L3;
  /** One line shown in the desktop dropdown and the search palette. */
  hint?: L3;
  badge?: L3;
}

export interface NavGroup {
  label: L3;
  href?: string;
  children?: NavLeaf[];
}

/** Prefix a locale-relative href. Anchors on the home page keep working. */
export function l(locale: string, href: string) {
  if (/^(https?:|mailto:|tel:)/.test(href)) return href;
  return `/${locale}${href === "/" ? "" : href}`;
}

export function pick(v: L3, locale: string) {
  return v[(locale in v ? locale : "en") as Loc];
}

/* ─── Services: the eight tracks the site actually delivers ─── */
export const SERVICE_LINKS: NavLeaf[] = [
  {
    href: "/product-import",
    label: { ar: "سحب ونقل المنتجات", en: "Product import", fr: "Import de produits" },
    hint: { ar: "100 منتج من أي متجر بـ 49 ر.س خلال 24 ساعة", en: "100 products from any store, 49 SAR in 24h", fr: "100 produits, 49 SAR en 24 h" },
    badge: { ar: "جديد", en: "New", fr: "Nouveau" },
  },
  {
    href: "/store/salla-store-setup",
    label: { ar: "تجهيز متجر سلة", en: "Salla store setup", fr: "Boutique Salla" },
    hint: { ar: "متجر كامل جاهز للبيع من الصفر", en: "A complete store, ready to sell", fr: "Boutique complète, prête à vendre" },
  },
  {
    href: "/store/salla-custom-theme",
    label: { ar: "ثيم سلة مخصص", en: "Custom Salla theme", fr: "Thème Salla sur mesure" },
    hint: { ar: "واجهة مبنية حول علامتك وحدها", en: "A storefront built around your brand", fr: "Une vitrine à votre image" },
  },
  {
    href: "/store/store-seo",
    label: { ar: "تحسين التحويل وSEO", en: "Conversion & SEO", fr: "Conversion & SEO" },
    hint: { ar: "زيارات أكثر، وطلبات أكثر من نفس الزيارات", en: "More traffic, more orders from it", fr: "Plus de trafic, plus de commandes" },
  },
  {
    href: "/store/digital-marketing",
    label: { ar: "التسويق وإدارة الحملات", en: "Marketing & campaigns", fr: "Marketing & campagnes" },
    hint: { ar: "حملات Google وMeta وSnapchat بقياس مستمر", en: "Google, Meta and Snapchat, measured", fr: "Google, Meta et Snapchat, mesurés" },
  },
  {
    href: "/store/brand-identity-design",
    label: { ar: "الهوية البصرية", en: "Brand identity", fr: "Identité visuelle" },
    hint: { ar: "هوية متماسكة عبر كل نقطة تواصل", en: "One identity across every touchpoint", fr: "Une identité cohérente partout" },
  },
  {
    href: "/store/custom-app-development",
    label: { ar: "التطبيقات والمنصات المخصصة", en: "Custom apps & platforms", fr: "Applications sur mesure" },
    hint: { ar: "أنظمة مبنية حول طريقة عمل مشروعك", en: "Systems shaped around how you work", fr: "Des systèmes adaptés à vous" },
  },
  {
    href: "/store/automation-workflows",
    label: { ar: "الأتمتة وربط الأنظمة", en: "Automation & integrations", fr: "Automatisation & intégrations" },
    hint: { ar: "أقل عمل يدوي وأقل أخطاء تشغيلية", en: "Less manual work, fewer errors", fr: "Moins de travail manuel" },
  },
  {
    href: "/store/ai-product-photography",
    label: { ar: "التصوير بالذكاء الاصطناعي", en: "AI product photography", fr: "Photographie IA" },
    hint: { ar: "صور منتجات بجودة استوديو دون استوديو", en: "Studio-grade product shots, no studio", fr: "Photos studio, sans studio" },
  },
  {
    href: "/ai-media",
    label: { ar: "أعمال الذكاء الاصطناعي", en: "AI portfolio", fr: "Portfolio IA" },
    hint: { ar: "معرض تصوير المنتجات والأزياء وإعلانات العطور", en: "Product photography, fashion campaigns and perfume ads", fr: "Photos produits, campagnes mode et publicités de parfums" },
  },
];

/* ─── Sector solutions: full landing pages, not store items ─── */
export const SOLUTION_LINKS: NavLeaf[] = [
  {
    href: "/solutions/legal",
    label: { ar: "مواقع المحامين ومكاتب المحاماة", en: "Law firm websites", fr: "Sites pour cabinets d'avocats" },
    hint: { ar: "موقع يبني الثقة ويحجز الاستشارات", en: "A site that earns trust and books consultations", fr: "Un site qui inspire confiance" },
    badge: { ar: "جديد", en: "New", fr: "Nouveau" },
  },
  {
    href: "/wakalati-theme",
    label: { ar: "ثيم وكالتي لمنصة سلة", en: "Wakalati theme for Salla", fr: "Thème Wakalati pour Salla" },
    hint: { ar: "شرح كامل وأدوات مجانية ومساعد CSS", en: "Full guide, free tools and a CSS assistant", fr: "Guide complet et outils gratuits" },
    badge: { ar: "جديد", en: "New", fr: "Nouveau" },
  },
  {
    href: "/sidra-theme",
    label: { ar: "ثيم سِدرة لمنصة سلة", en: "SIDRA theme for Salla", fr: "Thème SIDRA pour Salla" },
    hint: { ar: "منتجنا الخاص: 46 مكوّنًا وتوثيق كامل", en: "Our own product: 46 blocks, fully documented", fr: "Notre produit : 46 blocs documentés" },
  },
  {
    href: "/salla-theme-coupons",
    label: { ar: "كود خصم ثيمات سلة", en: "Salla theme coupons", fr: "Codes promo thèmes Salla" },
    hint: { ar: "خصم 20% على 14 ثيم مدفوع", en: "20% off 14 paid themes", fr: "20 % sur 14 thèmes payants" },
    badge: { ar: "خصم 20%", en: "20% off", fr: "-20 %" },
  },
];

/* ─── Primary navigation ───
   Four destinations. Solutions and the SIDRA theme still have their pages
   and live in the footer; the header carries only what moves a visitor
   toward a conversation. */
export const PRIMARY_NAV: NavGroup[] = [
  {
    label: { ar: "الخدمات", en: "Services", fr: "Services" },
    href: "/services",
    children: SERVICE_LINKS,
  },
  { label: { ar: "أعمالنا", en: "Work", fr: "Réalisations" }, href: "/#work" },
  { label: { ar: "تواصل", en: "Contact", fr: "Contact" }, href: "/contact" },
  { label: { ar: "للمحامين", en: "Law firms", fr: "Avocats" }, href: "/solutions/legal" },
  { label: { ar: "المنتجات", en: "Products", fr: "Produits" }, href: "/store" },
  { label: { ar: "المدونة", en: "Journal", fr: "Journal" }, href: "/blog" },
];

/* ─── Footer-only link sets ─── */
export const COMPANY_LINKS: NavLeaf[] = [
  { href: "/#services", label: { ar: "ما نقدمه", en: "What we do", fr: "Ce que nous faisons" } },
  /* The full catalogue: 250 services beyond the sixteen priced products. */
  { href: "/services", label: { ar: "كل الخدمات", en: "All services", fr: "Tous les services" } },
  { href: "/#process", label: { ar: "طريقة العمل", en: "How we work", fr: "Notre méthode" } },
  { href: "/#work", label: { ar: "نماذج أعمال", en: "Selected work", fr: "Réalisations" } },
  { href: "/#faq", label: { ar: "الأسئلة الشائعة", en: "FAQ", fr: "FAQ" } },
  /* The training course: its own page, reachable from the footer of every page. */
  { href: "/courses/salla-store-designer", label: { ar: "دورة تصميم متاجر سلة", en: "Salla store design course", fr: "Formation design Salla" } },
  { href: "/contact", label: { ar: "تواصل معنا", en: "Contact", fr: "Contact" } },
];

export const ACCOUNT_LINKS: NavLeaf[] = [
  { href: "/store", label: { ar: "كل المنتجات", en: "All products", fr: "Tous les produits" } },
  { href: "/dashboard", label: { ar: "بوابة العملاء", en: "Client portal", fr: "Espace client" } },
  { href: "/dashboard/orders", label: { ar: "متابعة الطلبات", en: "Track orders", fr: "Suivi des commandes" } },
];

export const LEGAL_LINKS: NavLeaf[] = [
  { href: "/policy", label: { ar: "الشروط وسياسة الخصوصية", en: "Terms & privacy", fr: "Conditions & confidentialité" } },
];

/* ─── Lawyer landing pages (/solutions/legal/...) — linked from every
   footer so each one is reachable within two clicks of any page ─── */
export const LAWYER_LINKS: NavLeaf[] = [
  { href: "/solutions/legal", label: { ar: "تصميم مواقع المحامين", en: "Law firm websites", fr: "Sites d'avocats" } },
  { href: "/solutions/legal/city/riyadh", label: { ar: "مواقع محاماة الرياض", en: "Riyadh law firms", fr: "Avocats Riyad" } },
  { href: "/solutions/legal/city/jeddah", label: { ar: "مواقع محاماة جدة", en: "Jeddah law firms", fr: "Avocats Djeddah" } },
  { href: "/solutions/legal/city/dammam-khobar", label: { ar: "مواقع محاماة الدمام والخبر", en: "Dammam & Khobar", fr: "Dammam & Khobar" } },
  { href: "/solutions/legal/practice/labor-lawyer-website", label: { ar: "موقع محامي عمالي", en: "Labour lawyer site", fr: "Avocat droit du travail" } },
  { href: "/solutions/legal/practice/commercial-lawyer-website", label: { ar: "موقع محامي تجاري", en: "Commercial lawyer site", fr: "Avocat d'affaires" } },
  { href: "/solutions/legal/practice/family-lawyer-website", label: { ar: "موقع محامي أحوال شخصية", en: "Family lawyer site", fr: "Avocat de la famille" } },
];

/* ─── Gulf market landing pages (/markets/<slug>) ─── */
export const MARKET_LINKS: NavLeaf[] = [
  { href: "/markets/uae", label: { ar: "متاجر الإمارات", en: "UAE stores", fr: "Boutiques EAU" } },
  { href: "/markets/oman", label: { ar: "متاجر عُمان", en: "Oman stores", fr: "Boutiques Oman" } },
  { href: "/markets/kuwait", label: { ar: "متاجر الكويت", en: "Kuwait stores", fr: "Boutiques Koweït" } },
  { href: "/markets/qatar", label: { ar: "متاجر قطر", en: "Qatar stores", fr: "Boutiques Qatar" } },
  { href: "/markets/bahrain", label: { ar: "متاجر البحرين", en: "Bahrain stores", fr: "Boutiques Bahreïn" } },
];

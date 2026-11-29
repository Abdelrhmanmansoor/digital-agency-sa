/* ═══════════════════════════════════════════════════════════════════════════
   PRODUCT IMPORT — /product-import
   Packages are priced against what freelancers on Khamsat list for the same
   job (about $15 for 50 products, $10 per extra 50, as of Nov 2026): more
   products for less, plus the clean-up a freelancer export does not include.
═══════════════════════════════════════════════════════════════════════════ */

export type Pair = { ar: string; en: string };

export const IMPORT_PACKAGES: { key: string; name: Pair; count: number; price: number; hours: number; best?: boolean; includes: Pair[] }[] = [
  {
    key: "starter",
    name: { ar: "البداية", en: "Starter" },
    count: 100,
    price: 49,
    hours: 24,
    includes: [
      { ar: "100 منتج من متجر أو مورّد واحد", en: "100 products from one store or supplier" },
      { ar: "الاسم والوصف والسعر والصور", en: "Name, description, price and images" },
      { ar: "الخيارات والمتغيرات وSKU", en: "Options, variants and SKUs" },
      { ar: "ملف جاهز لسلة أو زد", en: "A Salla or Zid-ready file" },
    ],
  },
  {
    key: "store",
    name: { ar: "المتجر", en: "Store" },
    count: 500,
    price: 149,
    hours: 48,
    best: true,
    includes: [
      { ar: "500 منتج من حتى 3 مصادر", en: "500 products from up to 3 sources" },
      { ar: "كل ما في باقة البداية", en: "Everything in Starter" },
      { ar: "رفع مباشر لمتجرك وترتيب التصنيفات", en: "Direct upload and category mapping" },
      { ar: "تعديل الأسعار بهامش ربحك وتحويل العملة", en: "Bulk pricing with your margin and currency" },
      { ar: "ضغط الصور وفحص التكرار", en: "Image compression and duplicate check" },
    ],
  },
  {
    key: "full",
    name: { ar: "النقل الكامل", en: "Full migration" },
    count: 2000,
    price: 399,
    hours: 96,
    includes: [
      { ar: "2,000 منتج من مصادر متعددة", en: "2,000 products from multiple sources" },
      { ar: "كل ما في باقة المتجر", en: "Everything in Store" },
      { ar: "نقل كامل من منصة لأخرى (زد ⇄ سلة ⇄ شوبيفاي)", en: "Full platform migration (Zid ⇄ Salla ⇄ Shopify)" },
      { ar: "تحويل الروابط القديمة للحفاظ على ترتيب جوجل", en: "Old URL redirects to keep Google rankings" },
      { ar: "تقرير فحص بعد الرفع", en: "Post-upload audit report" },
    ],
  },
];

export const EXTRA_PER_100 = 15;
export const SEO_REWRITE_PER_PRODUCT = 2;

export const SOURCES = [
  "Salla · سلة",
  "Zid · زد",
  "Shopify",
  "WooCommerce",
  "Amazon · أمازون",
  "Noon · نون",
  "AliExpress",
  "Alibaba",
  "Trendyol",
  "Temu",
  "CJdropshipping",
  "Excel / CSV",
];

/* What a freelancer export gives you vs what we deliver. */
export const COMPARE: { row: Pair; market: Pair; us: Pair }[] = [
  { row: { ar: "سعر 100 منتج", en: "Price for 100 products" }, market: { ar: "≈ 25$ (94 ر.س)", en: "≈ $25 (94 SAR)" }, us: { ar: "49 ر.س", en: "49 SAR" } },
  { row: { ar: "سعر 500 منتج", en: "Price for 500 products" }, market: { ar: "≈ 105$ (394 ر.س)", en: "≈ $105 (394 SAR)" }, us: { ar: "149 ر.س", en: "149 SAR" } },
  { row: { ar: "المتغيرات والمقاسات وSKU", en: "Variants, sizes and SKUs" }, market: { ar: "غالبًا لا", en: "Often not" }, us: { ar: "مشمولة", en: "Included" } },
  { row: { ar: "رفع مباشر للمتجر", en: "Direct upload to your store" }, market: { ar: "ملف فقط", en: "File only" }, us: { ar: "من باقة المتجر", en: "From the Store plan" } },
  { row: { ar: "تعديل الأسعار بهامش ربح", en: "Bulk margin pricing" }, market: { ar: "لا", en: "No" }, us: { ar: "مشمول", en: "Included" } },
  { row: { ar: "فحص الأخطاء بعد الرفع", en: "Post-upload error check" }, market: { ar: "لا", en: "No" }, us: { ar: "مشمول", en: "Included" } },
  { row: { ar: "عقد وفاتورة", en: "Contract and invoice" }, market: { ar: "لا", en: "No" }, us: { ar: "نعم", en: "Yes" } },
];

export const STEPS: { title: Pair; body: Pair }[] = [
  { title: { ar: "أرسل الرابط", en: "Send the link" }, body: { ar: "رابط المتجر أو المورّد أو ملف المنتجات على واتساب، وعدد المنتجات المطلوب.", en: "Send the store, supplier link or product file on WhatsApp, with the product count." } },
  { title: { ar: "نسحب وننظّف", en: "We pull and clean" }, body: { ar: "نسحب البيانات والصور، نرتب المتغيرات، نطبق هامش ربحك، ونحذف المكرر.", en: "We pull data and images, sort variants, apply your margin and remove duplicates." } },
  { title: { ar: "نرفع ونفحص", en: "We upload and check" }, body: { ar: "نرفعها لمتجرك أو نسلمك الملف، ثم نفحص كل منتج قبل التسليم.", en: "We upload or hand over the file, then check every product before delivery." } },
];

export const IMPORT_FAQ: { q: Pair; a: Pair }[] = [
  { q: { ar: "من أي مواقع يمكن سحب المنتجات؟", en: "Which sites can you import from?" }, a: { ar: "من أي متجر إلكتروني عام: سلة، زد، شوبيفاي، ووكومرس، أمازون، نون، علي إكسبريس، ترينديول، وأي موقع يعرض المنتجات بشكل عام، إضافة إلى ملفات Excel وCSV من المورّدين.", en: "Any public online store: Salla, Zid, Shopify, WooCommerce, Amazon, Noon, AliExpress, Trendyol and any site listing products publicly, plus supplier Excel/CSV files." } },
  { q: { ar: "كم يستغرق سحب المنتجات؟", en: "How long does it take?" }, a: { ar: "100 منتج خلال 24 ساعة، 500 منتج خلال 48 ساعة، و2,000 منتج خلال 4 أيام عمل.", en: "100 products in 24 hours, 500 in 48 hours, 2,000 in 4 working days." } },
  { q: { ar: "هل يمكن نقل المنتجات من زد إلى سلة أو العكس؟", en: "Can you move products from Zid to Salla or back?" }, a: { ar: "نعم، مع الصور والخيارات والتصنيفات، ومع تحويل الروابط القديمة في باقة النقل الكامل حتى لا تخسر ترتيبك في جوجل.", en: "Yes, with images, options and categories, plus old-URL redirects in the Full migration plan so you keep your rankings." } },
  { q: { ar: "هل يجوز سحب منتجات متجر منافس؟", en: "Is it allowed to import a competitor's products?" }, a: { ar: "البيانات العامة كالأسماء والأسعار والمواصفات مرجع مشروع لتسعير منتجاتك. أما الصور والأوصاف فهي ملك أصحابها؛ لذلك ننصح بإعادة كتابة الأوصاف (وهو أفضل للسيو أيضًا) واستخدام صورك أو صور المورّد المصرّح بها. نسحب لك من مصادر لك حق استخدامها.", en: "Public data such as names, prices and specs are a fair reference for pricing. Images and descriptions belong to their owners, so we recommend rewritten descriptions (better for SEO too) and your own or supplier-licensed images. We import from sources you have the right to use." } },
  { q: { ar: "هل المحتوى المنسوخ يضر ترتيبي في جوجل؟", en: "Does copied content hurt my Google ranking?" }, a: { ar: "الأوصاف المكررة حرفيًا من مواقع أخرى تُضعف فرصة تصدّر صفحاتك. لهذا نوفر إعادة كتابة العناوين والأوصاف بكلمات مفتاحية بـ 2 ر.س للمنتج.", en: "Word-for-word duplicate descriptions weaken your ranking chances, so we offer keyword-rich rewrites at 2 SAR per product." } },
  { q: { ar: "هل تسحبون منتجات علي إكسبريس للدروبشيبينغ؟", en: "Do you import AliExpress products for dropshipping?" }, a: { ar: "نعم، مع تحويل الأسعار للريال وإضافة هامش ربحك وحذف الإشارات للمورّد من الأوصاف.", en: "Yes, converting prices to SAR, adding your margin and removing supplier references from descriptions." } },
  { q: { ar: "ماذا لو أردت أكثر من 2,000 منتج؟", en: "What if I need more than 2,000 products?" }, a: { ar: "كل 100 منتج إضافية بـ 15 ر.س، ونرسل لك عرضًا للكميات الكبيرة جدًا.", en: "Each extra 100 products is 15 SAR, with a quote for very large catalogues." } },
];

export const IMPORT_KEYWORDS = {
  ar: [
    "سحب منتجات",
    "سحب منتجات من متجر",
    "خدمة سحب المنتجات",
    "سحب منتجات سلة",
    "سحب منتجات زد",
    "سحب منتجات من اي متجر",
    "نقل منتجات من متجر الى متجر",
    "نقل المنتجات من زد الى سلة",
    "نقل المنتجات من سلة الى زد",
    "سحب منتجات علي اكسبريس الى سلة",
    "سحب منتجات امازون",
    "سحب منتجات شوبيفاي",
    "سحب منتجات نون",
    "سحب منتجات ترينديول",
    "رفع منتجات على سلة",
    "رفع منتجات زد",
    "إدخال منتجات متجر الكتروني",
    "استيراد منتجات بالجملة",
    "ملف اكسل منتجات سلة",
    "نسخ منتجات متجر",
    "دروب شيبينغ سلة",
  ],
  en: ["product scraping service", "import products to Salla", "Zid product import", "copy products from another store", "bulk product upload Saudi", "AliExpress to Salla", "Shopify to Salla migration"],
};

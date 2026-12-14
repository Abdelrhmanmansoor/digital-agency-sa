import { ACTIVE_COUPONS, SECTORS, TOTAL_COUPONS, type ThemeSector } from "@/lib/theme-coupons";

/* Copy for /salla-theme-coupons. The Arabic page is the one people search
   for ("كود خصم ثيمات سلة"), so its headings carry the search phrases in the
   words merchants actually type, while the sentences around them stay in the
   light Saudi register the brand speaks in. English serves /en and /fr. */

export type Lang = "ar" | "en";

export interface SectorGuide {
  title: string;
  body: string;
  /** Which theme sector the picks come from; omitted when none fits. */
  sector?: ThemeSector;
}

const byReviews = (sector: ThemeSector) =>
  ACTIVE_COUPONS.filter((t) => t.sector === sector).sort((a, b) => b.reviews - a.reviews);

const listAr = (sector: ThemeSector) => byReviews(sector).map((t) => `ثيم ${t.name}`).join("، ");
const listEn = (sector: ThemeSector) => byReviews(sector).map((t) => t.latin).join(", ");

export const COPY = {
  ar: {
    metaTitle: `كود خصم ثيمات سلة 2026 | كوبونات ${TOTAL_COUPONS} ثيم — Solimanx`,
    metaDescription:
      `كوبون خصم لكل ثيم في متجر ثيمات سلة: ${TOTAL_COUPONS} كوبون جاهز، انسخه وينزل السعر عند الدفع. وإذا شريت الثيم من هنا نصمّم متجرك عليه بخصم 70%. محدّث ديسمبر 2026.`,
    keywords: [
      "كود خصم ثيمات سلة",
      "كوبون خصم ثيمات سلة",
      "كوبونات ثيمات سلة",
      "كود خصم متجر ثيمات سلة",
      "كود خصم ثيم سلة",
      "خصم ثيمات سلة",
      "كود خصم ثيم سلة 2026",
      "أكواد خصم سلة",
      "ثيمات سلة",
      "قوالب سلة",
      "متجر ثيمات سلة",
      "متجر قوالب سلة",
      "أفضل ثيمات سلة",
      "أفضل ثيم سلة",
      "ثيم سلة مجاني",
      "ثيمات سلة مجانية",
      "ثيم رائد مجاني",
      "أسعار ثيمات سلة",
      "كم سعر ثيم سلة",
      "أرخص ثيم سلة",
      "ثيمات سلة مدفوعة",
      "ثيم سلة للأزياء",
      "ثيم سلة للعبايات",
      "ثيم سلة للعطور",
      "ثيم سلة للإلكترونيات",
      "ثيم سلة للتمور",
      "ثيم سلة للمطاعم",
      "ثيم سلة للمجوهرات",
      "ثيم سلة للمنتجات الرقمية",
      "تصميم ثيم سلة",
      "تركيب ثيم سلة",
      "تخصيص ثيم سلة",
      "تعديل ثيم سلة",
      "ثيم سلة مخصص",
      "مقارنة ثيمات سلة",
      ...ACTIVE_COUPONS.map((t) => `كود خصم ثيم ${t.name}`),
    ],
    crumbsHome: "الرئيسية",
    crumbsHere: "كود خصم ثيمات سلة",
    eyebrow: "محدّث 14 ديسمبر 2026",
    h1: `كود خصم ثيمات سلة: ${TOTAL_COUPONS} كوبون، وخصم 70% على تصميم متجرك`,
    hook: "لكل ثيم في متجر ثيمات سلة كوبون هنا. انسخه، الصقه في صفحة الدفع، والسعر ينزل على طول.",
    lead: "وإذا شريت الثيم من هنا، نصمّم لك متجرك عليه بخصم 70% — هوية، أقسام، رفع منتجات، دفع وشحن.",
    ctaThemes: "شف الثيمات والأكواد",
    ctaHelp: "أبي أحد يختار لي",
    helpHello: "مرحبًا، أحتاج مساعدة في اختيار ثيم سلة مناسب لمتجري.",
    offer: {
      kicker: "عرض من سليمان إكس",
      title: "مبروك لك خصم 70% على تصميم متجرك بالثيم اللي تشتريه",
      body: "تشتري الثيم بالكوبون من متجر سلة، وإحنا نجهّز متجرك عليه: هوية، أقسام، رفع منتجات، دفع وشحن. الخصم على تصميم المتجر بس، وسعر الثيم نفسه ما يتغيّر.",
      cta: "كلّمني على واتساب",
      hello: "مرحبًا، شفت عرض خصم 70% على تصميم المتجر مع الثيم اللي أشتريه. أبي أعرف التفاصيل.",
    },
    facts: [
      ["ثيمات بكوبون", `${TOTAL_COUPONS} ثيم`],
      ["مكان الكود", "صفحة الدفع في سلة"],
      ["خصم التصميم", "70% إذا شريت الثيم من هنا"],
      ["آخر تحديث", "14 ديسمبر 2026"],
    ],
    gridKicker: "ثيمات بتفاصيل كاملة",
    featuredKicker: "اختيارنا الأول",
    featuredTitle: "أفضل 4 ثيمات سلة الآن",
    featuredLead: "ما لك خلق تلف على 300 ثيم؟ هذي أربعة نرشّحها لأغلب المتاجر. انسخ الكوبون واشترِ.",
    pick: "اختيارنا",
    allKicker: "دليل الأكواد",
    allTitle: (n: number) => `كل أكواد خصم ثيمات سلة (${n} ثيم)`,
    allLead: "ابحث باسم الثيم، انسخ الكوبون، وافتح صفحة الثيم في سلة. الصورة من متجر ثيمات سلة نفسه، والرابط يوديك لصفحة الثيم.",
    searchPlaceholder: "ابحث باسم الثيم أو الكود…",
    openTheme: "افتح الثيم في سلة",
    linkOnlyShort: "الخصم عبر الرابط مباشرة",
    noResults: "ما فيه ثيم بهذا الاسم — جرّب جزء من الاسم.",
    showAll: (n: number) => `عرض كل الأكواد (${n})`,
    gridTitle: "ثيمات بالسعر والتقييم والمعاينة",
    gridLead:
      "السعر المشطوب هو سعر الثيم اليوم في متجر ثيمات سلة، والرقم الكبير سعره بعد الكوبون (تقديري على أساس خصم 20%، والخصم الفعلي يظهر لك في صفحة الدفع قبل ما تدفع).",
    all: "الكل",
    filterLabel: "تصفية الثيمات حسب نوع المتجر",
    sortLabel: "ترتيب",
    sortDefault: "الأكثر طلبًا",
    sortPrice: "الأقل سعرًا",
    countSuffix: "ثيم",
    themePrefix: "ثيم",
    off: "كوبون خصم",
    reviews: "تقييم",
    newTheme: "ثيم جديد",
    by: "المطوّر",
    sar: "ر.س",
    afterLabel: "بعد الكوبون",
    copy: "نسخ الكود",
    copied: "تم النسخ",
    linkOnly: "الخصم يُطبَّق عبر رابط الشراء",
    buy: "اشترِ بالخصم",
    demo: "معاينة الثيم",
    altFor: (name: string, sector: ThemeSector) => `واجهة ثيم ${name} لمنصة سلة، مناسب لـ${SECTORS[sector].arFor}`,
    fitFor: (sector: ThemeSector) => `مناسب لـ${SECTORS[sector].arFor}`,

    /* ── Free vs paid ── */
    freeKicker: "قبل ما تدفع",
    freeTitle: "ثيم مجاني ولا مدفوع؟",
    freeLead:
      "في متجر ثيمات سلة اليوم 302 ثيم، منها ثيمين مجانيين بس. المجاني يكفيك تبدأ، والمدفوع يفرق في الشكل والسرعة وخدمة المطوّر.",
    freeCards: [
      [
        "الثيم المجاني",
        "ثيم رائد هو الافتراضي في سلة، وثيم عطاء مجاني كذلك. يناسبك إذا توك بادي وتحتاج متجر شغّال بسرعة، أو تبي تجرب الفكرة قبل ما تدفع. عيبه إن شكله قريب من كل المتاجر اللي مثلك، والتخصيص فيه محدود.",
      ],
      [
        "الثيم المدفوع",
        "يبدأ من 230 ريال ويوصل 2,990 ريال، والوسيط حوالي 332 ريال. تدفع مقابل تصميم يفرق، أقسام جاهزة أكثر، وسرعة أفضل على الجوال. أغلب الثيمات في هذي الصفحة مدفوعة، ولكل واحد كوبون ينزل سعره.",
      ],
    ],
    checksTitle: "أربعة أشياء افحصها قبل ما تدفع",
    checks: [
      "افتح المعاينة من جوالك مو من الكمبيوتر، وتصرّف كأنك عميل: صفحة منتج، مقاس، سلة، دفع.",
      "شف سرعة التحميل في الصفحة الرئيسية وصفحة المنتج — أغلب زوارك يدخلون من الجوال.",
      "تأكد إن الثيم يدعم اللي تحتاجه: فلاتر، مقاسات، خيارات شحن، الدفع الآجل (تابي وتمارا)، نسخة إنجليزية.",
      "اقرأ تقييمات التجار في صفحة الثيم، وشف آخر مرة حدّث فيها المطوّر الثيم.",
    ],

    /* ── Prices ── */
    pricesKicker: "الأسعار",
    pricesTitle: "كم سعر ثيم سلة فعلًا؟",
    pricesLead: "أرقام من متجر ثيمات سلة نفسه، مقروءة 14 ديسمبر 2026.",
    priceStats: [
      ["عدد الثيمات", "302 ثيم"],
      ["المجاني", "2 ثيم"],
      ["أرخص ثيم مدفوع", "230 ر.س"],
      ["الوسيط", "332 ر.س"],
      ["أغلى ثيم", "2,990 ر.س"],
      ["تحت 300 ريال", "145 ثيم"],
    ],
    priceNotes: [
      [
        "سعر الثيم غير سعر المتجر",
        "الثيم تشتريه مرة واحدة، لكن المتجر يحتاج هوية ورفع منتجات وضبط دفع وشحن. لا تخلط بين الاثنين وقت الميزانية.",
      ],
      [
        "العروض تتغيّر",
        "سلة والمطوّرون يسوون عروض متكررة، فالسعر اللي تشوفه اليوم قد يختلف بعد أسبوع. السعر النهائي يظهر لك في صفحة الدفع قبل ما تدفع.",
      ],
      [
        "خصم 70% عرض منفصل",
        "خصم 70% يجي مع شراء الثيم من هنا، وهو على خدمة تصميم المتجر، ما يغيّر سعر الثيم ولا يمتد لخدمة ثانية.",
      ],
    ],

    /* ── Steps ── */
    stepsKicker: "طريقة استخدام كوبون سلة",
    stepsTitle: "ثلاث خطوات وينزل السعر",
    steps: [
      ["01", "انسخ الكود", "اضغط «نسخ الكود» تحت الثيم اللي اخترته. كل ثيم له كوبون خاص فيه."],
      ["02", "افتح صفحة الثيم", "اضغط «اشترِ بالخصم» عشان تفتح صفحة الثيم في متجر ثيمات سلة، وضفه للسلة."],
      ["03", "الصق الكوبون", "في صفحة الدفع الصق الكود في خانة كود الخصم، وأكمل الدفع بعد ما تتأكد إن الخصم انطبق."],
    ],

    /* ── Sectors ── */
    guideKicker: "دليل الاختيار",
    guideTitle: "أي ثيم يناسب متجرك؟",
    guideLead:
      "الثيم المناسب يختصر عليك شهور تعديل. ابدأ من نوع بضاعتك، وبعدها شف الثيمات اللي تناسبها من القائمة.",
    sectors: [
      {
        sector: "fashion",
        title: "ثيمات سلة لمتاجر الأزياء والعبايات",
        body: `أهم شي: صور كبيرة، مقاسات واضحة، وفلاتر لون ومقاس. جرّب المعاينة من الجوال، لأن أغلب طلبات الأزياء تجي من إنستقرام وسناب شات. من اللي عندنا بالكوبون: ${listAr("fashion")}.`,
      },
      {
        sector: "beauty",
        title: "ثيمات سلة لمتاجر العطور والتجميل",
        body: `صورة المنتج هي البطل، فاختر ثيم يعطي الصور مساحة ويعرض العروض والباقات. انتبه لصفحة المنتج: وصف واضح، مكوّنات، وخيارات الحجم. من اللي عندنا: ${listAr("beauty")}.`,
      },
      {
        sector: "electronics",
        title: "ثيمات سلة لمتاجر الإلكترونيات والجوالات",
        body: `المواصفات والمقارنة هي اللي تحسم البيعة. شف كيف يعرض الثيم المواصفات والضمان والتقسيط قبل ما تقرر. من اللي عندنا: ${listAr("electronics")}.`,
      },
      {
        sector: "digital",
        title: "ثيم سلة للمنتجات الرقمية والبطاقات",
        body: `تبيع شي ما يحتاج شحن؟ أهم شي التسليم التلقائي وسرعة الشراء. من اللي عندنا: ${listAr("digital")}.`,
      },
      {
        title: "ثيم سلة لمتاجر التمور والأغذية",
        body: "الطلب موسمي في رمضان والأعياد، فتحتاج بانرات موسمية وسلة سريعة وباقات. شف كيف يتعامل الثيم مع الباقات والأوزان قبل ما تشتري.",
      },
      {
        title: "ثيم سلة للمطاعم والكافيهات",
        body: "تحتاج منيو واضح، فروع وأوقات عمل، وطلب بأقل خطوات. الثيم المزدحم بالحركات يبطئ الطلب، فالأبسط غالبًا أفضل لك.",
      },
      {
        title: "ثيم سلة للمجوهرات والساعات",
        body: "صور قريبة وتفاصيل، وخامات ومقاسات. الثيم الهادئ يخدمك أكثر من الثيم اللي فيه حركة في كل مكان.",
      },
      {
        title: "ثيم سلة للأثاث ومستلزمات البيت",
        body: "منتجات ثقيلة وأسعار أعلى، فتحتاج صور كبيرة ومقاسات وتفاصيل شحن وتركيب واضحة في صفحة المنتج.",
      },
      {
        title: "ثيم سلة للمتاجر الخدمية والحجوزات",
        body: "إذا تبيع خدمة مو منتج، دور على ثيم يخدم الحجز والمواعيد بدل السلة العادية، أو خذ ثيم متجر ونعدّله لك على الخدمة.",
      },
    ] as SectorGuide[],

    /* ── Comparison ── */
    compareKicker: "مقارنة سريعة",
    compareTitle: "مقارنة ثيمات سلة: السعر والتقييم والكوبون",
    compareLead: "أربعة عشر ثيم بالتفاصيل الكاملة، محدّثة من متجر ثيمات سلة اليوم. الأرقام قابلة للتغيّر، والكوبون يطبّق عند الدفع.",
    compareCols: ["الثيم", "النشاط", "التقييم", "سعر المتجر", "الكوبون"],
    compareNote: "التقييمات من تجار شرروا الثيم واستخدموه، مو منّا.",

    customKicker: "تبي أحد يركّبه لك؟",
    customTitle: "نركّب الثيم على هويتك، أو نبني لك ثيم سلة مخصص",
    customBody:
      "تشتري الثيم بالكوبون، وإحنا نركّبه ونطبّق هويتك ونرفع منتجاتك ونضبط الدفع والشحن. وإذا تبي شي ما فيه أحد ثاني، نبني لك ثيم سلة مخصص من الصفر. خصم 70% على تصميم المتجر إذا شريت الثيم من هنا.",
    customLinks: [
      ["/store/salla-store-setup", "تجهيز متجر سلة"],
      ["/store/salla-custom-theme", "ثيم سلة مخصص"],
      ["/sidra-theme", "ثيم سِدرة لمنصة سلة"],
      ["/store/store-seo", "تحسين SEO لمتجر سلة"],
    ],

    faqKicker: "أسئلة شائعة",
    faqTitle: "أسئلة عن أكواد خصم ثيمات سلة",
    faq: [
      ["هل كود خصم ثيمات سلة يشتغل على كل الثيمات؟", "لا. لكل ثيم في هذي الصفحة كوبون خاص فيه، فانسخ الكود اللي تحت الثيم اللي بتشتريه. كود ثيم رابح مثلًا ما يشتغل على ثيم سيليا."],
      ["كم نسبة الخصم في كوبونات ثيمات سلة؟", "تختلف من ثيم لثيم، والكوبون يطبّق على سعر الثيم في صفحة الدفع. الأرقام اللي تشوفها عندنا بعد الكوبون تقديرية على أساس 20%، والخصم الفعلي يظهر لك قبل ما تدفع."],
      ["وين أحط كوبون الخصم في سلة؟", "بعد ما تضيف الثيم للسلة، تلقى في صفحة الدفع خانة «كود الخصم». الصق الكود فيها، وتأكد إن السعر نزل قبل ما تكمل الدفع."],
      ["وش أفضل ثيم سلة لمتجر أزياء أو عبايات؟", `من الثيمات اللي عندنا بالكوبون: ${listAr("fashion")}. ثيم سيليا وساجي من أكثرها تقييمًا من التجار.`],
      ["وش أفضل ثيم سلة لمتجر عطور أو تجميل؟", `${listAr("beauty")}. جرّب المعاينة من الجوال، لأن قرار الشراء في العطور يعتمد على الصورة.`],
      ["وش أفضل ثيم سلة لمتجر إلكترونيات؟", `${listAr("electronics")}. ثيم ملاك من أكثرها تقييمًا، وفيه أكثر من ألف تقييم في المتجر.`],
      ["الثيم المجاني يكفيني ولا أدفع؟", "لو توك بادي وميزانيتك مشدودة، ثيم رائد المجاني يكفيك تشتغل. إذا تبي شكل يفرق وسرعة أفضل وتحديثات من المطوّر، الثيم المدفوع أريح لك على المدى الطويل."],
      ["كم سعر ثيم سلة؟", "المدفوع يبدأ من 230 ريال ويوصل 2,990 ريال، والوسيط حوالي 332 ريال. الكوبون ينزل السعر، والخصم يظهر في صفحة الدفع."],
      ["هل أقدر أجرّب الثيم قبل الشراء؟", "نعم. زر «معاينة الثيم» يفتح المتجر التجريبي الرسمي للثيم على سلة، فتشوف الصفحة الرئيسية وصفحة المنتج والسلة قبل ما تدفع."],
      ["الكوبون ما اشتغل، وش أسوي؟", "تأكد إنك نسخت كود الثيم نفسه وإنك فتحت صفحة الثيم من زر «اشترِ بالخصم». إذا استمرت المشكلة كلّمني على واتساب ونشوف لك كود بديل."],
      ["هل تركّبون الثيم وتخصّصونه؟", "نعم. نركّب الثيم ونطبّق هويتك ونرفع منتجاتك ونضبط الدفع والشحن، أو نبني لك ثيم سلة مخصص. وخصم 70% على التصميم إذا شريت الثيم من هنا."],
      ["وش خصم 70% بالضبط؟", "خصم على خدمة تصميم متجرك إذا شريت الثيم من هذي الصفحة. ما ينزل سعر الثيم نفسه، وما يشمل خدمات ثانية، وما له تاريخ انتهاء محدد نعلنه."],
    ],

    finalTitle: "اخترت ثيمك؟ خلّنا نجهّز متجرك عليه.",
    finalBody: "أرسل اسم الثيم ونشاطك، ونرد عليك بخطة وسعر التركيب والتخصيص — وخصم 70% على التصميم إذا شريت الثيم من هنا.",
    finalHello: "مرحبًا، اخترت ثيم سلة وأبي تركيب وتخصيص بخصم 70%.",
    finalCta: "كلّمني على واتساب",
    disclaimer:
      "الأسعار والتقييمات مقروءة من متجر ثيمات سلة (api.salla.dev) في 14 ديسمبر 2026، وقائمة الأكواد محدّثة في نفس اليوم. السعر بعد الكوبون تقديري على أساس خصم 20%، والخصم الفعلي يظهر في صفحة الدفع. روابط الشراء روابط تسويق بالعمولة ولا تغيّر السعر عليك. صور الثيمات من متجر ثيمات سلة وتعود لمطوّريها. سلة علامة تجارية لمالكها، وهذي الصفحة ليست تابعة لها.",
  },
  en: {
    metaTitle: `Salla Theme Coupon Codes 2026 | Coupons for ${TOTAL_COUPONS} Themes — Solimanx`,
    metaDescription:
      `A coupon for every theme in the Salla theme store: ${TOTAL_COUPONS} codes, copy one and the price drops at checkout. Buy the theme through us and we build your store on it at 70% off. Updated December 2026.`,
    keywords: [
      "Salla theme coupon",
      "Salla theme discount code",
      "Salla themes coupon codes",
      "Salla theme store coupon",
      "best Salla themes",
      "Salla store themes",
      "Salla templates",
      "free Salla theme",
      "Salla theme price",
      "Salla fashion theme",
      "Salla perfume theme",
      "Salla electronics theme",
      "Salla dates store theme",
      "Salla custom theme",
      "Salla theme installation",
      ...ACTIVE_COUPONS.map((t) => `${t.latin} Salla theme coupon`),
    ],
    crumbsHome: "Home",
    crumbsHere: "Salla theme coupons",
    eyebrow: "Updated 14 December 2026",
    h1: `Salla theme coupon codes: ${TOTAL_COUPONS} coupons, and 70% off your store design`,
    hook: "Every theme in the Salla theme store has a coupon here. Copy it, paste it at checkout, and the price drops.",
    lead: "Buy the theme through this page and we design your store on it at 70% off: identity, sections, products, payments and shipping.",
    ctaThemes: "Browse themes and codes",
    ctaHelp: "Help me choose",
    helpHello: "Hello, I need help choosing a Salla theme for my store.",
    offer: {
      kicker: "An offer from Solimanx",
      title: "70% off your store design when you buy the theme",
      body: "Buy the theme with its coupon in the Salla store and we set the store up on it: identity, sections, products, payments and shipping. The discount is on the design work, not on the theme's price.",
      cta: "Message us on WhatsApp",
      hello: "Hello, I saw the 70% off store design offer with a Salla theme. I would like the details.",
    },
    facts: [
      ["Themes with a coupon", `${TOTAL_COUPONS} themes`],
      ["Where the code goes", "Salla checkout"],
      ["Design discount", "70% when you buy the theme here"],
      ["Last updated", "14 December 2026"],
    ],
    gridKicker: "Themes and coupons",
    featuredKicker: "Our top picks",
    featuredTitle: "The 4 best Salla themes right now",
    featuredLead: "No time to scroll 300 themes? These four suit most stores. Copy the coupon and buy.",
    pick: "Pick",
    allKicker: "Coupon directory",
    allTitle: (n: number) => `Every Salla theme coupon (${n} themes)`,
    allLead: "Search by theme name, copy the coupon, then open the theme in Salla. Each image comes from the Salla theme store and links to that theme's page.",
    searchPlaceholder: "Search by theme name or code…",
    openTheme: "Open in Salla",
    linkOnlyShort: "Discount applied through the link",
    noResults: "No theme by that name — try part of the name.",
    showAll: (n: number) => `Show all coupons (${n})`,
    gridTitle: "Pick a Salla theme and copy its coupon",
    gridLead:
      "The struck-through figure is the theme's price in the Salla theme store today; the large figure is the price after the coupon (an estimate based on 20% off, and the real discount shows at checkout before you pay).",
    all: "All",
    filterLabel: "Filter themes by store type",
    sortLabel: "Sort",
    sortDefault: "Most popular",
    sortPrice: "Lowest price",
    countSuffix: "themes",
    themePrefix: "",
    off: "Coupon",
    reviews: "reviews",
    newTheme: "New theme",
    by: "Developer",
    sar: "SAR",
    afterLabel: "With coupon",
    copy: "Copy code",
    copied: "Copied",
    linkOnly: "Discount applied through the buy link",
    buy: "Buy with discount",
    demo: "Preview",
    altFor: (name: string, sector: ThemeSector) => `${name} theme for Salla, built for ${SECTORS[sector].enFor}`,
    fitFor: (sector: ThemeSector) => `For ${SECTORS[sector].enFor}`,

    freeKicker: "Before you pay",
    freeTitle: "Free theme or paid theme?",
    freeLead:
      "The Salla theme store lists 302 themes today, and only two of them are free. A free theme is enough to start; a paid one changes the look, the speed and the support you get.",
    freeCards: [
      [
        "The free theme",
        "Raed is Salla's default theme, and Ataa is free as well. It suits a store that needs to be live quickly, or a first test before spending. What you give up is a look shared with thousands of stores, and limited customisation.",
      ],
      [
        "The paid theme",
        "They start at SAR 230 and reach SAR 2,990, with a median around SAR 332. You pay for a distinct design, more ready sections and better mobile speed. Most themes on this page are paid, and each one has a coupon.",
      ],
    ],
    checksTitle: "Four things to check before you pay",
    checks: [
      "Open the demo on your phone, not your laptop, and shop it: product page, size, cart, checkout.",
      "Look at load speed on the home page and a product page — most of your visitors are on mobile.",
      "Confirm the theme supports what you need: filters, sizes, shipping options, buy-now-pay-later (Tabby, Tamara), an English version.",
      "Read the merchant reviews on the theme page, and see when the developer last updated it.",
    ],

    pricesKicker: "Prices",
    pricesTitle: "What a Salla theme actually costs",
    pricesLead: "Figures read from the Salla theme store itself on 14 December 2026.",
    priceStats: [
      ["Themes listed", "302"],
      ["Free", "2"],
      ["Cheapest paid", "SAR 230"],
      ["Median", "SAR 332"],
      ["Most expensive", "SAR 2,990"],
      ["Under SAR 300", "145"],
    ],
    priceNotes: [
      [
        "A theme is not a store",
        "You buy the theme once; the store still needs an identity, products uploaded, payments and shipping. Keep the two apart when you budget.",
      ],
      [
        "Offers move",
        "Salla and developers run frequent promotions, so today's price may differ next week. The final price shows at checkout before you pay.",
      ],
      [
        "The 70% is a separate offer",
        "The 70% off comes with buying the theme here, applies to the store design service, does not change the theme's price and does not extend to other services.",
      ],
    ],

    stepsKicker: "Using a Salla coupon",
    stepsTitle: "Three steps to the lower price",
    steps: [
      ["01", "Copy the code", "Press “Copy code” under the theme you chose. Every theme has its own coupon."],
      ["02", "Open the theme", "Press “Buy with discount” to open the theme in the Salla theme store, then add it to the cart."],
      ["03", "Paste the coupon", "Paste the code into the discount field at checkout, check that it applied, then pay."],
    ],

    guideKicker: "Buying guide",
    guideTitle: "Which Salla theme fits your store?",
    guideLead: "The right theme saves months of edits. Start from what you sell, then look at the themes that match.",
    sectors: [
      {
        sector: "fashion",
        title: "Salla themes for fashion and abaya stores",
        body: `What matters: large images, clear sizes, colour and size filters. Preview on a phone — most fashion orders come from Instagram and Snapchat. Ours with a coupon: ${listEn("fashion")}.`,
      },
      {
        sector: "beauty",
        title: "Salla themes for perfume and cosmetics stores",
        body: `The product photo carries the sale, so pick a theme that gives images room and shows bundles. Check the product page: clear description, ingredients, size options. Ours: ${listEn("beauty")}.`,
      },
      {
        sector: "electronics",
        title: "Salla themes for electronics and phone stores",
        body: `Specs and comparison close the sale. See how the theme presents specifications, warranty and instalments before you decide. Ours: ${listEn("electronics")}.`,
      },
      {
        sector: "digital",
        title: "A Salla theme for digital products and gift cards",
        body: `Selling something that needs no shipping? Automatic delivery and a fast checkout matter most. Ours: ${listEn("digital")}.`,
      },
      {
        title: "Salla themes for dates and food stores",
        body: "Demand is seasonal in Ramadan and the holidays, so you need seasonal banners, a fast cart and bundles. Check how the theme handles bundles and weights.",
      },
      {
        title: "Salla themes for restaurants and cafés",
        body: "You need a clear menu, branches and opening hours, and an order in as few steps as possible. A busy theme slows ordering down, so the plainer one usually wins.",
      },
      {
        title: "Salla themes for jewellery and watches",
        body: "Close-up photography, materials and sizes. A calm theme serves you better than one moving in every corner.",
      },
      {
        title: "Salla themes for furniture and home goods",
        body: "Heavy products at higher prices need large images, dimensions, and clear shipping and assembly details on the product page.",
      },
      {
        title: "Salla themes for service and booking stores",
        body: "If you sell a service rather than a product, look for a theme built around booking and appointments, or take a store theme and have it adapted.",
      },
    ] as SectorGuide[],

    compareKicker: "Side by side",
    compareTitle: "Salla themes compared: price, rating and coupon",
    compareLead: "Fourteen themes with full details, read from the Salla theme store today. Figures move, and the coupon applies at checkout.",
    compareCols: ["Theme", "Type", "Rating", "Store price", "Coupon"],
    compareNote: "Ratings come from merchants who bought and used the theme, not from us.",

    customKicker: "Want someone to set it up?",
    customTitle: "We install the theme on your identity, or build you a custom Salla theme",
    customBody:
      "Buy the theme with the coupon and we install it, apply your identity, upload your products and set up payments and shipping. If you want something nobody else has, we build a custom Salla theme from scratch. 70% off the store design when you buy the theme here.",
    customLinks: [
      ["/store/salla-store-setup", "Salla store setup"],
      ["/store/salla-custom-theme", "Custom Salla theme"],
      ["/sidra-theme", "SIDRA theme for Salla"],
      ["/store/store-seo", "Salla store SEO"],
    ],

    faqKicker: "FAQ",
    faqTitle: "Questions about Salla theme coupons",
    faq: [
      ["Does one Salla coupon work on every theme?", "No. Each theme on this page has its own coupon, so copy the code under the theme you are buying. Rabeh's code will not work on Selia."],
      ["How much do the coupons take off?", "It differs by theme, and the coupon applies to the theme price at checkout. The after-coupon figures here are estimates based on 20% off; the real discount shows before you pay."],
      ["Where do I enter the coupon in Salla?", "Once the theme is in the cart, the checkout page has a discount code field. Paste the code, confirm the price dropped, then pay."],
      ["Which Salla theme suits a fashion or abaya store?", `Ours with a coupon: ${listEn("fashion")}. Selia and Saji carry the most merchant reviews.`],
      ["Which Salla theme suits a perfume or beauty store?", `${listEn("beauty")}. Preview on a phone: in perfume the photograph decides the sale.`],
      ["Which Salla theme suits an electronics store?", `${listEn("electronics")}. Malak has more than a thousand reviews in the store.`],
      ["Is a free theme enough?", "If you are starting with a tight budget, Raed is free and enough to run. If you want a distinct look, better mobile speed and developer updates, a paid theme is the easier ride."],
      ["How much does a Salla theme cost?", "Paid themes start at SAR 230 and reach SAR 2,990, with a median around SAR 332. The coupon lowers that, and the discount shows at checkout."],
      ["Can I try a theme before buying?", "Yes. “Preview” opens the theme's official Salla demo store, so you can walk the home page, a product page and the cart first."],
      ["The code did not work. What now?", "Check that you copied that theme's code and opened the theme from “Buy with discount”. If it still fails, message us on WhatsApp and we will find you another code."],
      ["Can you install and customise the theme?", "Yes. We install it, apply your identity, upload products and set up payments and shipping, or build a fully custom Salla theme. And 70% off the design when you buy the theme here."],
      ["What exactly is the 70% off?", "A discount on the store design service when you buy the theme from this page. It does not lower the theme's price, does not cover other services, and has no end date we are publishing."],
    ],

    finalTitle: "Chosen a theme? Let us set up your store on it.",
    finalBody: "Send us the theme name and what you sell, and we reply with a plan and a price for installation and customisation — with 70% off the design when you buy the theme here.",
    finalHello: "Hello, I picked a Salla theme and I want installation and customisation at 70% off.",
    finalCta: "Message us on WhatsApp",
    disclaimer:
      "Prices and ratings read from the Salla theme store (api.salla.dev) on 14 December 2026, coupon list updated the same day. The price with coupon is an estimate based on 20% off; the real discount shows at checkout. Buy links are affiliate links and do not change your price. Theme images come from the Salla theme store and belong to their developers. Salla is a trademark of its owner; this page is not affiliated with it.",
  },
};

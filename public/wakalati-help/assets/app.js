/* Wakalati help center. Plain JS, no dependencies. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SUPPORT = '966541807586';
  var waLink = function (text) { return 'https://wa.me/' + SUPPORT + (text ? '?text=' + encodeURIComponent(text) : ''); };
  var fmtBytes = function (n) {
    if (!isFinite(n)) return '–';
    if (n < 1024) return n + ' B';
    if (n < 1048576) return (n / 1024).toFixed(0) + ' KB';
    return (n / 1048576).toFixed(n < 10485760 ? 2 : 1) + ' MB';
  };

  var ICONS = {
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    list: '<path d="M4 7h16M4 12h10M4 17h13"/>',
    megaphone: '<path d="M4 10v4h3l7 4V6L7 10H4z"/><path d="M18 9a4 4 0 0 1 0 6"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 15l4-4 3 3 5-6"/>',
    award: '<circle cx="12" cy="9" r="5"/><path d="M9 13l-2 8 5-3 5 3-2-8"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    chat: '<path d="M4 5h16v11H8l-4 4z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    video: '<rect x="3" y="5" width="13" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    steps: '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 12h3M14 12h3"/>',
    article: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    tabs: '<path d="M3 8h6V5h6v3h6v11H3z"/>'
  };
  var svg = function (name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.grid) + '</svg>'; };

  // One entry per home block in the theme's twilight.json (25).
  var BLOCKS = [
    { id: 'hero-slider', cat: 'hero', icon: 'image', ar: 'السلايدر الرئيسي', en: 'Hero Slider',
      sum: 'صور أو فيديوهات رئيسية بعناوين وأزرار، حتى 8 شرائح.',
      groups: [
        ['المظهر', ['نمط التصميم: تحريري، سينمائي، منقسم، حملة', 'ارتفاع السلايدر: ملء الشاشة، كبير، متوسط، أو ارتفاع مخصص من 480 إلى 1080 بكسل']],
        ['الحركة', ['تبديل الشرائح تلقائيًا بسرعة هادئة (8 ث) أو متوسطة (6 ث) أو سريعة (4 ث)', 'الانتقال: تلاشي ناعم، انزلاق، تكبير هادئ', 'أدوات التنقل: نقاط وشريط تقدم، نقاط، أسهم، كلاهما، أو بدون']],
        ['كل شريحة', ['العنوان والوصف والأزرار', 'صورة للكمبيوتر وصورة للجوال، أو فيديو مباشر', 'نقطة التركيز وقوة التعتيم', 'عرض أو كوبون مع تاريخ انتهاء وعدّاد تنازلي']]
      ],
      tip: 'مع التشغيل التلقائي يبقى زر الإيقاف ظاهرًا دائمًا، حتى مع اختيار «بدون» أدوات تنقل.' },
    { id: 'hero-panels', cat: 'hero', icon: 'grid', ar: 'البنرات المقسمة', en: 'Hero Panels',
      sum: 'بانر واحد أو اثنان أو ثلاثة جنبًا إلى جنب.',
      groups: [
        ['التخطيط', ['عدد البنرات: 1، 2، 3', 'الارتفاع: عادي أو طويل', 'موضع النص: أسفل، المنتصف، أعلى', 'تعتيم الصور لوضوح النص: بدون، خفيف، متوسط، قوي']],
        ['كل بانر', ['صورة الكمبيوتر وصورة الجوال', 'عنوان صغير، العنوان، وصف قصير', 'نص الزر ورابطه']]
      ] },
    { id: 'marquee', cat: 'hero', icon: 'list', ar: 'الشريط المتحرك', en: 'Marquee Strip',
      sum: 'شعارات أو نصوص أو أيقونات أو عروض في شريط يتحرك بلا انقطاع.',
      groups: [
        ['المحتوى', ['نوع الشريط: شعارات داخل كروت، نصوص، أيقونة ونص، شريط عروض', 'حتى 16 عنصرًا: أيقونة من سلة أو صورة، نص، رابط']],
        ['الحركة', ['السرعة: بطيء، متوسط، سريع', 'الاتجاه: تلقائي حسب اللغة أو عكسه', 'إيقاف الحركة عند مرور الماوس أو اللمس']],
        ['المظهر', ['مستقيم أو مائل', 'داخل كروت أو بدونها', 'حدود الشريط، ودمجه مع القسم السابق', 'خلفية شريط العروض: لون الهوية، داكن، لون مخصص']]
      ],
      tip: 'اعرض المنصات التي تعمل عليها كقدرات (سلة، زد…) وليس كشراكات، ما لم تكن شريكًا رسميًا.' },
    { id: 'spotlight', cat: 'content', icon: 'layers', ar: 'البطاقات المميزة', en: 'Spotlight Cards',
      sum: 'خدمات أو مشاريع أو عروض داخل بطاقات أنيقة.',
      groups: [
        ['الإعدادات', ['تصميم البطاقات: متساوية، بطاقة رئيسية مميزة، شبكة عروض', 'عدد الأعمدة: 2، 3، 4', 'نسبة الصورة: عريضة، مربعة، طولية', 'إظهار الأزرار']],
        ['كل بطاقة', ['الصورة، عنوان صغير، العنوان، الوصف', 'نص الزر ورابطه: منتج خدمة، مقال، أو ملف PDF']]
      ] },
    { id: 'smart-cta', cat: 'contact', icon: 'megaphone', ar: 'العنوان الترويجي', en: 'Smart CTA',
      sum: 'عنوان قوي ووصف وزر يدفع العميل لخطوة واحدة.',
      groups: [
        ['النص', ['حجم العنوان من صغير إلى ضخم، وسماكته، وأقصى عرض له', 'التفاف أسطر متوازن لتجنّب كلمة وحيدة في آخر سطر', 'لون تلقائي من الهوية أو مخصص']],
        ['الزر', ['ممتلئ أو بإطار، الحجم، الاستدارة، العرض، تأثير المرور، أيقونة', 'الوجهة: منتج، تصنيف، ماركة، صفحة، واتساب، هاتف، بريد، قسم في الصفحة…', 'عند عدم وجود وجهة: إخفاء الزر أو إظهاره كنص']],
        ['القسم', ['المحاذاة، الخلفية، العرض الكامل أو داخل الحاوية، المسافات، الحدود', 'أحجام مستقلة للجوال']]
      ] },
    { id: 'feature-showcase', cat: 'content', icon: 'grid', ar: 'معرض المميزات والشرح', en: 'Smart Feature Showcase',
      sum: 'بطاقات بصور تشرح خدماتك أو مزاياك، شبكة على الكمبيوتر وسلايدر على الجوال.',
      groups: [
        ['العرض', ['تلقائي أو شبكة أو سلايدر', 'الأعمدة للكمبيوتر والتابلت والجوال كلٌّ على حدة', 'تساوي ارتفاع البطاقات ومحاذاة الأزرار', 'السلايدر: أسهم، نقاط، جزء من البطاقة التالية، تشغيل تلقائي']],
        ['البطاقة', ['نسبة الصورة من 1:1 إلى 16:9، واستدارتها', 'شكل البطاقة: بسيط، داخل صندوق، بإطار', 'الصورة فوق النص أو تحته', 'أقصى عدد أسطر للوصف', 'حركة المرور: ارتفاع، تكبير، بدون']]
      ] },
    { id: 'media-content', cat: 'content', icon: 'image', ar: 'المحتوى مع صورة أو فيديو', en: 'Media & Content',
      sum: 'نص وأزرار بجانب صورة أو فيديو أو YouTube أو Vimeo.',
      groups: [
        ['الوسائط', ['صورة (وصورة للجوال)، ملف فيديو MP4/WebM، YouTube، Vimeo، أو بدون', 'النسبة، الملاءمة، موضع التركيز، العرض داخل العمود', 'حاوية بلون وهامش، استدارة، ظل', 'الفيديو: تشغيل تلقائي، كتم، تكرار، أدوات تحكم، زر تشغيل كبير، إيقاف خارج الشاشة، غلاف بدل الفيديو على الجوال']],
        ['التخطيط', ['اتجاه تلقائي حسب اللغة أو الصورة يمين/يسار', 'نسبة الأعمدة 50/50 أو 60/40 أو 40/60 أو مخصصة', 'خلفية بلون أو تدرج']],
        ['الأزرار', ['زر أساسي وزر ثانوي، لكل منهما وجهة مستقلة']],
        ['الجوال', ['الصورة أولًا أو النص أولًا', 'إخفاء الشارة أو الوسائط، تقليل المسافات، خلفية مختلفة', 'إظهار القسم على كل الأجهزة أو الكمبيوتر فقط أو الجوال فقط']]
      ] },
    { id: 'smart-banner', cat: 'hero', icon: 'image', ar: 'البانر التفاعلي المتقدم', en: 'Smart Banner Plus',
      sum: 'بانر بصورة أو فيديو أو صورة شفافة، مع عناصر عائمة ونص وزرين.',
      groups: [
        ['الوسائط', ['صورة، فيديو MP4/WebM، أو صورة شفافة فوق خلفية ملونة', 'صور مستقلة للتابلت والجوال', 'الارتفاع من صغير إلى ملء الشاشة، والعرض، والاستدارة']],
        ['العناصر والمحتوى', ['عناصر عائمة تتجاوز حافة البانر', 'شارة، عنوان، وصف، وموضع النص أفقيًا ورأسيًا', 'زر أساسي وزر ثانوي']],
        ['التأثيرات', ['طبقة تعتيم داكنة أو فاتحة وقوتها', 'ظل، حد رفيع، توهج بلون المتجر أو مخصص', 'لمعان ثابت أو متحرك أو عند المرور']],
        ['الجوال', ['ارتفاع تلقائي 4:5 (موصى به)', 'توزيع العناصر، أقصى عدد لها، إظهار الأوصاف', 'تشغيل الحركات المستمرة على الجوال']]
      ] },
    { id: 'statistics', cat: 'trust', icon: 'chart', ar: 'الإحصائيات والأرقام', en: 'Smart Statistics',
      sum: 'أرقام إنجازاتك تُعدّ تصاعديًا عند ظهورها.',
      groups: [
        ['الإعدادات', ['الشكل: صف بسيط، بطاقات ناعمة، إبراز الأرقام', 'الأعمدة وعرض الجوال', 'حجم الأرقام ولونها', 'فواصل بين الأعمدة', 'عدّ الأرقام تصاعديًا']]
      ],
      tip: 'استخدم أرقامًا حقيقية يمكنك إثباتها: عدد المشاريع، سنوات الخبرة، العملاء.' },
    { id: 'bento', cat: 'content', icon: 'grid', ar: 'البطاقات المتنوعة (بينتو)', en: 'Smart Bento Cards',
      sum: 'شبكة بطاقات بأحجام مختلفة لعرض الخدمات بشكل حديث.',
      groups: [
        ['الإعدادات', ['البطاقات بمحتواها وأحجامها', 'ارتفاع البطاقات واستدارتها', 'عنوان القسم ومحاذاته']]
      ] },
    { id: 'logos', cat: 'trust', icon: 'award', ar: 'الشعارات والشركاء', en: 'Logos & Integrations',
      sum: 'شعارات العملاء أو الأدوات التي تعمل بها، مع زر اختياري.',
      groups: [
        ['الإعدادات', ['الشعارات', 'زر اختياري بوجهة من القائمة', 'عنوان القسم ووصفه']]
      ] },
    { id: 'floating-showcase', cat: 'content', icon: 'image', ar: 'المعرض العائم', en: 'Floating Showcase',
      sum: 'معرض أعمال بصور بارتفاعات متدرجة.',
      groups: [
        ['الإعدادات', ['الشكل: متدرج، شبكة متساوية، صف أفقي', 'عدد العناصر في الصف: 3 أو 4', 'الجوال: سلايدر بالسحب أو عمودان', 'شكل العناصر: مربع، طولي، عرضي']]
      ] },
    { id: 'faq', cat: 'contact', icon: 'help', ar: 'الأسئلة الشائعة', en: 'Smart FAQ',
      sum: 'أسئلة وأجوبة قابلة للفتح والإغلاق.',
      groups: [
        ['الإعدادات', ['الشكل: خطوط فاصلة، صفوف بإطار، بطاقات', 'عمود أو عمودان', 'سؤال واحد مفتوح أو عدة أسئلة', 'عند التحميل: كلها مغلقة أو الأول مفتوح', 'الأيقونة: سهم أو +']]
      ] },
    { id: 'impact', cat: 'trust', icon: 'chart', ar: 'أثرنا بالأرقام', en: 'Impact Metrics',
      sum: 'بطاقات أرقام مع بطاقة مميزة ورسم بياني تفاعلي.',
      groups: [
        ['الإعدادات', ['البطاقات بأرقامها', 'الأعمدة: 2 أو 3', 'حجم الأرقام', 'زخرفة البطاقة المميزة: خط منحني، أعمدة، بدون', 'رسم بياني تفاعلي بأرقامك']]
      ] },
    { id: 'categories', cat: 'sell', icon: 'list', ar: 'الأقسام والقطاعات', en: 'Categories Carousel',
      sum: 'شريط تصنيفات المتجر أو عناصر مخصصة.',
      groups: [
        ['الإعدادات', ['المصدر: تصنيفات المتجر أو عناصر مخصصة', 'اختيار التصنيفات، وأقصى عدد (4 إلى 16)', 'حجم البطاقات والصورة داخلها']]
      ] },
    { id: 'files', cat: 'contact', icon: 'download', ar: 'الملفات والتحميلات', en: 'Files & Downloads',
      sum: 'ملفات للتحميل: بروفايل الشركة، كتالوج، نماذج.',
      groups: [
        ['الإعدادات', ['الملفات', 'داخل صندوق أو صفوف بسيطة', 'زر التحميل: إطار، ممتلئ، أيقونة فقط', 'المسافات، نوع الملف، أيقونة الملف']]
      ] },
    { id: 'contact-cards', cat: 'contact', icon: 'phone', ar: 'بطاقات التواصل', en: 'Contact Cards',
      sum: 'بطاقات لطرق التواصل: هاتف، بريد، واتساب، موقع.',
      groups: [
        ['الإعدادات', ['البطاقات', 'الأعمدة: 2، 3، 4', 'الجوال: بطاقة في كل صف أو سلايدر', 'الرابط: نصي أو زر', 'موضع الصورة: زاوية البطاقة أو أعلاها']]
      ] },
    { id: 'stories', cat: 'trust', icon: 'chat', ar: 'آراء العملاء وقصصهم', en: 'Client Stories',
      sum: 'شهادات العملاء بشعاراتهم وأسمائهم.',
      groups: [
        ['الإعدادات', ['الشهادات', 'الشكل: شهادة كبيرة (سلايدر عند تعددها) أو بطاقات متعددة', 'حجم نص الشهادة ومحاذاته', 'موضع الشعار ورمز الاقتباس']]
      ],
      tip: 'اطلب إذن العميل قبل نشر اسمه أو شعاره.' },
    { id: 'pricing', cat: 'sell', icon: 'tag', ar: 'الباقات والأسعار', en: 'Pricing Plans',
      sum: 'جدول باقات مع إبراز الباقة المميزة.',
      groups: [
        ['الإعدادات', ['الباقات بأسعارها ومزاياها وأزرارها', 'إبراز المميزة: إطار أو خلفية بلون المتجر', 'الجوال: باقة في كل صف أو سلايدر', 'محاذاة النص وخلفية القسم']]
      ] },
    { id: 'build-package', cat: 'sell', icon: 'box', ar: 'كوّن باقتك', en: 'Build Your Package',
      sum: 'يختار العميل مكونات باقته خطوة بخطوة ثم يضيفها للسلة.',
      groups: [
        ['الإعدادات', ['منتج الباقة من سلة', 'صورة القسم', 'خطوات الباقة', 'إظهار مجموعات الباقة ونسبة الخصم', 'نص الزر']]
      ],
      tip: 'أنشئ في سلة منتجًا من نوع «باقة» أولًا، ثم اختره هنا.' },
    { id: 'video-products', cat: 'sell', icon: 'video', ar: 'بطاقات منتجات بالفيديو', en: 'Video Product Cards',
      sum: 'منتجات تعرض فيديو قصيرًا بدل الصورة.',
      groups: [
        ['المصدر', ['منتجات تختارها مع رابط فيديو لكل منها، أو أحدث المنتجات، أو تصنيف', 'استخدام فيديو المنتج المرفوع في سلة', 'أقصى عدد: 4 إلى 12']],
        ['العرض', ['التشغيل: عند ظهور البطاقة أو عند المرور', 'البطاقة: عمودية أو أفقية', 'شريط بالسحب أو شبكة، وعدد البطاقات في الصف']]
      ] },
    { id: 'portfolio', cat: 'trust', icon: 'briefcase', ar: 'أعمالنا ودراسات الحالة', en: 'Portfolio',
      sum: 'مشاريعك بصورها ونتائجها، حتى 12 مشروعًا مع فلتر حسب التصنيف.',
      groups: [
        ['كل مشروع', ['صورة المشروع واسمه', 'اسم العميل والتصنيف والوصف (اختيارية)', 'الخدمات المقدمة', 'رقم النتيجة ووصفها، مثل «+240%» و«نمو المبيعات»', 'رابط المشروع أو دراسة الحالة']],
        ['العرض', ['الشكل: تحريري ببطاقات عريضة وضيقة بالتناوب، شبكة متساوية، أو قائمة نصية بصور مصغرة', 'عمودان أو ثلاثة على الشاشات الكبيرة', 'فلتر حسب التصنيف', 'زر «كل الأعمال» برابطه']]
      ],
      tip: 'اكتب نتيجة رقمية حقيقية لكل مشروع. الرقم يقنع أكثر من الوصف الطويل.' },
    { id: 'process', cat: 'content', icon: 'steps', ar: 'طريقة عملنا', en: 'Process',
      sum: 'خطوات عملك مع العميل، حتى 6 خطوات.',
      groups: [
        ['كل خطوة', ['عنوان الخطوة', 'شرح الخطوة (اختياري)', 'ملاحظة قصيرة، مثل «يومان»']],
        ['العرض', ['خطوات متجاورة في صف واحد، أو صفوف عريضة بجانب العنوان', 'إظهار أرقام الخطوات أو إخفاؤها']]
      ] },
    { id: 'insights', cat: 'content', icon: 'article', ar: 'مقالات ورؤى', en: 'Insights',
      sum: 'أحدث مقالات مدونة متجرك في سلة.',
      groups: [
        ['الإعدادات', ['عدد المقالات: 3 أو 4 أو 6', 'الشكل: مقال رئيسي كبير وبجانبه قائمة، أو بطاقات متساوية', 'تاريخ النشر ومقتطف من المقال', 'زر المدونة ونصه']]
      ],
      tip: 'المقالات تأتي من مدونة سلة تلقائيًا. انشر مقالًا من لوحة سلة ويظهر هنا.' },
    { id: 'service-tabs', cat: 'content', icon: 'tabs', ar: 'تبويبات الخدمات', en: 'Service Tabs',
      sum: 'خدماتك في تبويبات، لكل تبويب صورة ونص ونقاط وزر. حتى 6 تبويبات.',
      groups: [
        ['كل تبويب', ['اسم التبويب وأيقونته', 'صورة (اختيارية)', 'العنوان والوصف', 'النقاط: كل نقطة في سطر', 'نص الزر ورابطه']],
        ['العرض', ['بطاقات بأيقونات أو أزرار نصية مدمجة', 'الصورة بعد النص أو قبله على الشاشات الكبيرة']]
      ] }
  ];

  /* ---------------- Toast & copy ---------------- */
  var toastEl = $('[data-toast]'), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }
  function copy(text, msg) {
    var done = function () { toast(msg || 'تم النسخ'); };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (b) copy(b.getAttribute('data-copy'), b.getAttribute('data-copy-msg'));
  });

  /* ---------------- Blocks catalogue ---------------- */
  var blockHost = $('[data-blocks]');
  blockHost.innerHTML = BLOCKS.map(function (b) {
    return '<details class="block" id="b-' + b.id + '" data-cat="' + b.cat + '">' +
      '<summary><span class="gi">' + svg(b.icon) + '</span><span class="block-t"><b>' + esc(b.ar) + '</b><em>' + esc(b.en) + '</em><small>' + esc(b.sum) + '</small></span></summary>' +
      '<div class="block-body">' + b.groups.map(function (g) {
        return '<div class="bgroup"><h4>' + esc(g[0]) + '</h4><ul>' + g[1].map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>';
      }).join('') + (b.tip ? '<p class="tip">' + esc(b.tip) + '</p>' : '') + '</div></details>';
  }).join('');
  $$('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      $$('[data-filter]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === btn)); });
      $$('.block', blockHost).forEach(function (el) { el.hidden = f !== 'all' && el.getAttribute('data-cat') !== f; });
    });
  });

  /* ---------------- Chips scrollspy ---------------- */
  var chips = $$('[data-chips] a');
  var chipFor = {};
  chips.forEach(function (a) { chipFor[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var a = chipFor[en.target.id];
        if (!a) return;
        chips.forEach(function (c) { c.classList.toggle('is-active', c === a); });
        var bar = a.parentNode;
        var target = a.offsetLeft - (bar.clientWidth - a.clientWidth) / 2;
        if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: target, behavior: 'smooth' });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(chipFor).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------------- Checklist ---------------- */
  var CK = 'wk-help-checklist-v2';
  var saved = store.get(CK, {});
  var boxes = $$('[data-checklist] input');
  var MSG = ['لنبدأ تجهيز متجرك', 'بداية ممتازة', 'تقدّم رائع، استمر', 'أوشكت على الانتهاء', 'متجرك جاهز. أحسنت!'];
  function renderProgress() {
    var n = boxes.filter(function (b) { return b.checked; }).length;
    $('[data-progress-num]').textContent = n;
    $('[data-ring]').style.setProperty('--p', String(n * 10));
    $('[data-progress-title]').textContent = MSG[n === 10 ? 4 : Math.min(3, Math.ceil(n / 3))];
    $('[data-progress-text]').textContent = n === 10 ? 'راجع متجرك على الجوال مرة أخيرة، ثم انشره.' : 'باقي ' + (10 - n) + ' خطوات. كل خطوة تأخذ دقائق قليلة.';
  }
  boxes.forEach(function (b) {
    b.checked = !!saved[b.value];
    b.addEventListener('change', function () { saved[b.value] = b.checked; store.set(CK, saved); renderProgress(); });
  });
  $('[data-checklist-reset]').addEventListener('click', function () {
    saved = {}; store.set(CK, saved); boxes.forEach(function (b) { b.checked = false; }); renderProgress();
  });
  renderProgress();

  /* ---------------- Upload ---------------- */
  var API = '/api/wakalati-media';
  var up = { ready: false, codeRequired: false, chunk: 3145728, imageMax: 10485760, videoMax: 18874368 };
  var queueEl = $('[data-queue]'), fileInput = $('[data-file]'), drop = $('[data-drop]');
  var storeInput = $('[data-up-store]'), codeInput = $('[data-up-code]');
  var queue = [], busy = false;
  storeInput.value = store.get('wk-up-store', '');
  codeInput.value = store.get('wk-up-code', '');
  storeInput.addEventListener('change', function () { store.set('wk-up-store', storeInput.value.trim()); });
  codeInput.addEventListener('change', function () { store.set('wk-up-code', codeInput.value.trim()); });

  fetch(API, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(); return r.json(); }).then(function (c) {
    up.ready = !!c.ready; up.codeRequired = !!c.codeRequired; up.chunk = c.chunkBytes || up.chunk;
    up.imageMax = c.imageMaxBytes || up.imageMax; up.videoMax = c.videoMaxBytes || up.videoMax;
    $('[data-code-field]').hidden = !up.codeRequired;
    $('[data-upload-off]').hidden = up.ready;
  }).catch(function () { $('[data-upload-off]').hidden = false; });

  function pick() { fileInput.click(); }
  drop.addEventListener('click', pick);
  drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
  fileInput.addEventListener('change', function () { addFiles(fileInput.files); fileInput.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('is-over'); }); });
  drop.addEventListener('drop', function (e) { if (e.dataTransfer) addFiles(e.dataTransfer.files); });

  var OK_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'video/mp4', 'video/webm'];
  function setState(item, text, cls) {
    var s = $('.qsub', item.el);
    s.textContent = text; s.className = 'qsub' + (cls ? ' ' + cls : '');
    if (cls === 'err') { var b = $('.bar', item.el); if (b) b.remove(); }
  }
  function setBar(item, p) { var i = $('.bar i', item.el); if (i) i.style.width = Math.round(p * 100) + '%'; }
  function addFiles(list) {
    Array.prototype.forEach.call(list || [], function (f) {
      var item = { file: f, el: document.createElement('li') };
      item.el.className = 'qitem';
      var isVid = /^video\//.test(f.type);
      var thumb = isVid ? svg('video') : '<img alt="" src="' + URL.createObjectURL(f) + '">';
      item.el.innerHTML = '<span class="qthumb">' + thumb + '</span><div class="qmeta"><div class="qname"></div><div class="qsub"></div><div class="bar"><i></i></div></div>';
      $('.qname', item.el).textContent = f.name;
      queueEl.prepend(item.el);
      var max = isVid ? up.videoMax : up.imageMax;
      var err = OK_TYPES.indexOf(f.type) < 0 ? 'نوع غير مدعوم. المسموح: صور JPG/PNG/WebP/GIF/AVIF وفيديو MP4/WebM.' :
        f.size > max ? 'الملف أكبر من ' + fmtBytes(max) + '. ' + (isVid ? 'قصّر الفيديو أو قلّل دقته.' : 'صغّره أولًا من أداة الضغط.') : '';
      if (!err && !up.ready) err = 'الرفع غير متاح الآن. أرسل الملف على واتساب.';
      if (!err && up.codeRequired && !codeInput.value.trim()) err = 'اكتب رمز الوصول أولًا، ثم أعد اختيار الملف.';
      if (err) { setState(item, err, 'err'); return; }
      setState(item, fmtBytes(f.size) + ' · في الانتظار', '');
      queue.push(item);
    });
    run();
  }

  function run() {
    if (busy || !queue.length) return;
    busy = true;
    var item = queue.shift();
    uploadOne(item).then(function (res) {
      var b = $('.bar', item.el); if (b) b.remove();
      setState(item, 'تم الرفع · ' + fmtBytes(item.file.size), 'ok');
      var row = document.createElement('div');
      row.className = 'qurl';
      row.innerHTML = '<input readonly dir="ltr" aria-label="رابط الملف"><button class="btn btn-primary btn-sm" type="button">نسخ الرابط</button>';
      var field = $('input', row);
      field.value = res.url;
      field.addEventListener('focus', function () { field.select(); });
      $('button', row).addEventListener('click', function () { copy(res.url, 'تم نسخ الرابط. الصقه في إعداد الثيم'); });
      item.el.appendChild(row);
      addRecent({ name: item.file.name, url: res.url, video: /^video\//.test(item.file.type), at: Date.now() });
      copy(res.url, 'تم الرفع ونسخ الرابط');
    }).catch(function (e) {
      setState(item, (e && e.message) || 'تعذّر الرفع. حاول مرة أخرى.', 'err');
    }).then(function () { busy = false; run(); });
  }

  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var s = '';
    for (var i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
    return s;
  }

  function sendChunk(f, id, index, total, onProgress) {
    return new Promise(function (resolve, reject) {
      var start = index * up.chunk, blob = f.slice(start, Math.min(f.size, start + up.chunk));
      var xhr = new XMLHttpRequest();
      xhr.open('POST', API + '/chunk');
      xhr.setRequestHeader('Content-Type', 'application/octet-stream');
      xhr.setRequestHeader('x-upload-id', id);
      xhr.setRequestHeader('x-chunk-index', String(index));
      xhr.setRequestHeader('x-chunk-total', String(total));
      xhr.setRequestHeader('x-file-size', String(f.size));
      xhr.setRequestHeader('x-file-type', f.type);
      xhr.setRequestHeader('x-access-code', codeInput.value.trim());
      xhr.upload.onprogress = function (e) { if (e.lengthComputable) onProgress(start + e.loaded); };
      xhr.onload = function () {
        var data = {}; try { data = JSON.parse(xhr.responseText); } catch (e) {}
        if (xhr.status >= 200 && xhr.status < 300 && data.sha) { resolve(data); return; }
        var err = new Error(data.error || 'تعذّر الرفع (' + xhr.status + ').');
        err.retry = xhr.status >= 500;
        reject(err);
      };
      xhr.onerror = function () { var err = new Error('انقطع الاتصال. تأكد من الإنترنت وحاول مجددًا.'); err.retry = true; reject(err); };
      xhr.send(blob);
    });
  }

  function uploadOne(item) {
    var f = item.file, id = newId(), total = Math.ceil(f.size / up.chunk), chunks = [];
    setState(item, 'جارٍ الرفع… 0%', '');
    var progress = function (done) {
      var p = Math.min(1, done / f.size);
      setBar(item, p * 0.92);
      setState(item, 'جارٍ الرفع… ' + Math.round(p * 100) + '% من ' + fmtBytes(f.size), '');
    };
    var i = 0;
    function next() {
      if (i >= total) return Promise.resolve();
      var tries = 0;
      function attempt() {
        return sendChunk(f, id, i, total, progress).catch(function (e) {
          if (e.retry && tries++ < 2) return new Promise(function (r) { setTimeout(r, 1200 * tries); }).then(attempt);
          throw e;
        });
      }
      return attempt().then(function (d) { chunks[i] = { sha: d.sha, sig: d.sig }; i++; return next(); });
    }
    return next().then(function () {
      setState(item, 'جارٍ تجهيز الرابط…', '');
      setBar(item, 0.96);
      return fetch(API + '/finalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ uploadId: id, name: f.name, store: storeInput.value.trim(), size: f.size, mime: f.type, code: codeInput.value.trim(), chunks: chunks })
      });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok || !d.url) throw new Error(d.error || 'تعذّر حفظ الملف.');
        setBar(item, 1);
        return d;
      });
    });
  }

  var RK = 'wk-up-recent';
  function renderRecent() {
    var list = store.get(RK, []);
    $('[data-recent-wrap]').hidden = !list.length;
    $('[data-recent]').innerHTML = list.map(function (r, i) {
      return '<li>' + svg(r.video ? 'video' : 'image') + '<span title="' + esc(r.name) + '">' + esc(r.name) + '</span><button class="link-btn" type="button" data-recent-copy="' + i + '">نسخ الرابط</button></li>';
    }).join('');
  }
  function addRecent(r) { var list = store.get(RK, []); list.unshift(r); store.set(RK, list.slice(0, 20)); renderRecent(); }
  $('[data-recent]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-recent-copy]');
    if (b) { var r = store.get(RK, [])[+b.getAttribute('data-recent-copy')]; if (r) copy(r.url, 'تم نسخ الرابط'); }
  });
  $('[data-recent-clear]').addEventListener('click', function () { store.set(RK, []); renderRecent(); });
  renderRecent();

  /* ---------------- Tool tabs ---------------- */
  var tabs = $$('[data-tool]');
  function openTool(name, focus) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tool') === name;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
      if (on) { var bar = t.parentNode; bar.scrollTo({ left: t.offsetLeft - (bar.clientWidth - t.clientWidth) / 2, behavior: 'smooth' }); }
    });
    $$('[data-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { openTool(t.getAttribute('data-tool')); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; // RTL: left moves forward
      if (!d) return;
      e.preventDefault();
      openTool(tabs[(i + d + tabs.length) % tabs.length].getAttribute('data-tool'), true);
    });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-open-tool]');
    if (a) openTool(a.getAttribute('data-open-tool'));
  });

  /* ---------------- Image compressor ---------------- */
  var C = {
    drop: $('[data-cdrop]'), file: $('[data-cfile]'), preset: $('[data-cpreset]'), w: $('[data-cw]'), h: $('[data-ch]'),
    fit: $('[data-cfit]'), format: $('[data-cformat]'), q: $('[data-cq]'), qout: $('[data-cqout]'), preview: $('[data-cpreview]'),
    stats: $('[data-cstats]'), before: $('[data-cbefore]'), after: $('[data-cafter]'), saved: $('[data-csaved]'),
    dl: $('[data-cdownload]'), upload: $('[data-cupload]')
  };
  var cImg = null, cName = '', cSize = 0, cBlob = null, cUrl = null, cTimer;
  var EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
  function loadImage(f) {
    if (!/^image\//.test(f.type)) { toast('اختر صورة'); return; }
    var img = new Image();
    img.onload = function () { cImg = img; cName = f.name.replace(/\.[^.]+$/, ''); cSize = f.size; render(); };
    img.onerror = function () { toast('تعذّر قراءة الصورة'); };
    img.src = URL.createObjectURL(f);
  }
  C.drop.addEventListener('click', function () { C.file.click(); });
  C.drop.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); C.file.click(); } });
  ['dragenter', 'dragover'].forEach(function (ev) { C.drop.addEventListener(ev, function (e) { e.preventDefault(); C.drop.classList.add('is-over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { C.drop.addEventListener(ev, function (e) { e.preventDefault(); C.drop.classList.remove('is-over'); }); });
  C.drop.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files[0]) loadImage(e.dataTransfer.files[0]); });
  C.file.addEventListener('change', function () { if (C.file.files[0]) loadImage(C.file.files[0]); C.file.value = ''; });
  function schedule() { clearTimeout(cTimer); cTimer = setTimeout(render, 180); }
  C.preset.addEventListener('change', function () {
    var m = C.preset.value.match(/^(\d+)x(\d+)/);
    if (m) { C.w.value = m[1]; C.h.value = m[2]; }
    schedule();
  });
  [C.w, C.h].forEach(function (el) { el.addEventListener('input', function () { C.preset.value = 'custom'; schedule(); }); });
  [C.fit, C.format].forEach(function (el) { el.addEventListener('change', schedule); });
  C.q.addEventListener('input', function () { C.qout.textContent = C.q.value; schedule(); });
  function render() {
    if (!cImg) return;
    var sw = cImg.naturalWidth, sh = cImg.naturalHeight;
    var tw = parseInt(C.w.value, 10) || 0, th = parseInt(C.h.value, 10) || 0;
    if (!tw && !th) { tw = sw; th = sh; }
    if (!th) th = Math.round(sh * tw / sw);
    if (!tw) tw = Math.round(sw * th / sh);
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d'), fmt = C.format.value;
    if (C.fit.value === 'cover') {
      /* Never upscale: keep the target ratio but shrink it to what the source can fill. */
      var k = Math.min(1, sw / tw, sh / th);
      cv.width = Math.max(1, Math.round(tw * k)); cv.height = Math.max(1, Math.round(th * k));
      var r = Math.max(cv.width / sw, cv.height / sh), dw = sw * r, dh = sh * r;
      if (fmt === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(cImg, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
    } else {
      var s = Math.min(1, tw / sw, th / sh);
      cv.width = Math.max(1, Math.round(sw * s)); cv.height = Math.max(1, Math.round(sh * s));
      if (fmt === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(cImg, 0, 0, cv.width, cv.height);
    }
    cv.toBlob(function (blob) {
      if (!blob) { toast('المتصفح لا يدعم هذه الصيغة'); return; }
      cBlob = blob;
      if (cUrl) URL.revokeObjectURL(cUrl);
      cUrl = URL.createObjectURL(blob);
      C.preview.innerHTML = '<img alt="معاينة الصورة بعد الضغط" src="' + cUrl + '">';
      C.stats.hidden = false;
      C.before.textContent = fmtBytes(cSize);
      C.after.textContent = fmtBytes(blob.size) + ' · ' + cv.width + '×' + cv.height;
      var pct = Math.round((1 - blob.size / cSize) * 100);
      C.saved.textContent = pct > 0 ? pct + '%' : 'لا يوجد';
      C.dl.href = cUrl; C.dl.download = (cName || 'image') + '-' + cv.width + 'x' + cv.height + '.' + (EXT[blob.type] || 'img');
      C.dl.hidden = false; C.upload.hidden = false;
    }, fmt, fmt === 'image/png' ? undefined : C.q.value / 100);
  }
  C.upload.addEventListener('click', function () {
    if (!cBlob) return;
    var file = new File([cBlob], (cName || 'image') + '.' + (EXT[cBlob.type] || 'img'), { type: cBlob.type });
    location.hash = '#upload';
    addFiles([file]);
  });

  /* ---------------- Video link check ---------------- */
  var V = { url: $('[data-vurl]'), btn: $('[data-vcheck]'), out: $('[data-vresult]'), preview: $('[data-vpreview]') };
  function vline(cls, text) { var li = document.createElement('li'); li.className = cls; li.textContent = text; V.out.appendChild(li); }
  function checkVideo() {
    var u = V.url.value.trim();
    V.out.innerHTML = '';
    if (!u) { vline('bad', 'الصق رابط الفيديو أولًا.'); return; }
    var url;
    try { url = new URL(u); } catch (e) { vline('bad', 'هذا ليس رابطًا صحيحًا.'); return; }
    if (/youtube\.com|youtu\.be|vimeo\.com|drive\.google|instagram\.com|tiktok\.com/i.test(url.hostname)) {
      vline('bad', 'هذا رابط صفحة وليس ملف فيديو. حقول الفيديو المباشر تحتاج ملف mp4 أو webm. (يوتيوب وVimeo مدعومان فقط في قسم «المحتوى مع صورة أو فيديو».)');
      return;
    }
    vline(url.protocol === 'https:' ? 'ok' : 'bad', url.protocol === 'https:' ? 'الرابط آمن (https).' : 'الرابط يجب أن يبدأ بـ https://');
    var ext = ((url.pathname.match(/\.(\w+)$/) || [])[1] || '').toLowerCase();
    var good = ext === 'mp4' || ext === 'webm';
    vline(good ? 'ok' : 'warn', good ? 'الصيغة ' + ext.toUpperCase() + ' مناسبة.' : 'الرابط لا ينتهي بـ mp4 أو webm. قد لا يعمل في كل الحقول.');
    V.preview.innerHTML = '';
    var v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.controls = true; v.preload = 'metadata';
    v.addEventListener('loadedmetadata', function () {
      var d = v.duration;
      vline('ok', 'الفيديو يعمل في المتصفح. المقاس ' + v.videoWidth + '×' + v.videoHeight + '.');
      if (isFinite(d)) vline(d <= 15 ? 'ok' : 'warn', 'المدة ' + d.toFixed(1) + ' ثانية' + (d > 15 ? '. الأقصر أخف وأفضل للخلفيات.' : '.') + (d > 8 ? ' فيديو صفحة التحميل يتوقف عند 8 ثوانٍ.' : ''));
      if (v.videoWidth > 1920) vline('warn', 'الدقة أعلى من اللازم. 1920×1080 أو 1280×720 تكفي.');
    }, { once: true });
    v.addEventListener('error', function () { vline('bad', 'المتصفح لم يستطع تشغيل الفيديو. تأكد أن الرابط مباشر وعام، وأن الترميز H.264.'); }, { once: true });
    v.src = u;
    V.preview.appendChild(v);
    fetch(u, { method: 'HEAD' }).then(function (r) {
      var n = +r.headers.get('content-length');
      if (n) vline(n <= 8388608 ? 'ok' : 'warn', 'الحجم ' + fmtBytes(n) + (n > 8388608 ? '. أكبر من 8MB، قد يبطئ المتجر.' : n > 3145728 ? '. مناسب للأقسام، لكن صفحة التحميل تحتاج أقل من 3MB.' : '. حجم ممتاز.'));
    }).catch(function () {});
  }
  V.btn.addEventListener('click', checkVideo);
  V.url.addEventListener('keydown', function (e) { if (e.key === 'Enter') checkVideo(); });

  /* ---------------- Palette & contrast ---------------- */
  var P = { color: $('[data-pcolor]'), hex: $('[data-phex]'), bg: $('[data-pbg]'), bghex: $('[data-pbghex]'), sw: $('[data-pswatches]'), checks: $('[data-pchecks]'), mock: $('[data-pmock]') };
  var hexRe = /^#[0-9a-f]{6}$/i, INK = '#18202f';
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hex(c) { return '#' + c.map(function (x) { return ('0' + Math.round(x).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return hex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function lum(h) { return rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function grade(r) { return r >= 4.5 ? 'ok' : r >= 3 ? 'warn' : 'bad'; }
  function renderPalette() {
    var c = P.hex.value.trim(), bg = P.bghex.value.trim();
    if (!hexRe.test(c) || !hexRe.test(bg)) return;
    var steps = [[0.92, '#ffffff'], [0.8, '#ffffff'], [0.6, '#ffffff'], [0.4, '#ffffff'], [0.2, '#ffffff'], [0, ''], [0.15, '#000000'], [0.3, '#000000'], [0.45, '#000000'], [0.6, '#000000']];
    P.sw.innerHTML = steps.map(function (s) {
      var h = s[0] ? mix(c, s[1], s[0]) : c.toLowerCase();
      var ink = ratio(h, '#ffffff') >= ratio(h, INK) ? '#ffffff' : INK;
      return '<button class="swatch" type="button" style="background:' + h + ';color:' + ink + '" data-copy="' + h + '" data-copy-msg="تم نسخ ' + h + '" aria-label="نسخ اللون ' + h + '">' + h + '</button>';
    }).join('');
    var onWhite = ratio(c, '#ffffff'), onDark = ratio(c, INK), link = ratio(c, bg), body = ratio(INK, bg);
    var btnInk = onWhite >= onDark ? '#ffffff' : INK, best = Math.max(onWhite, onDark);
    P.mock.style.background = bg; P.mock.style.color = INK;
    var mb = $('.mock-btn', P.mock); mb.style.background = c; mb.style.color = btnInk;
    $('b', P.mock).style.color = link >= 3 ? c : INK;
    P.checks.innerHTML = '';
    var add = function (cls, t) { var li = document.createElement('li'); li.className = cls; li.textContent = t; P.checks.appendChild(li); };
    add(grade(best), 'نص الأزرار: ' + (btnInk === '#ffffff' ? 'أبيض' : 'داكن') + ' فوق لون الهوية، تباين ' + best.toFixed(1) + ':1.' + (best >= 4.5 ? ' ممتاز.' : best >= 3 ? ' مقبول للنصوص الكبيرة فقط.' : ' ضعيف، اختر لونًا أغمق أو أفتح.'));
    add(grade(link), 'لون الهوية فوق الخلفية (روابط وعناوين ملونة): ' + link.toFixed(1) + ':1.' + (link >= 4.5 ? ' واضح.' : link >= 3 ? ' واضح للعناوين الكبيرة فقط.' : ' ضعيف، لن يُقرأ بسهولة.'));
    add(grade(body), 'النص العادي فوق الخلفية: ' + body.toFixed(1) + ':1.' + (body >= 4.5 ? ' واضح.' : ' اختر خلفية أفتح.'));
  }
  function bindColor(picker, text) {
    picker.addEventListener('input', function () { text.value = picker.value; renderPalette(); });
    text.addEventListener('input', function () {
      var v = text.value.trim(); if (v[0] !== '#') v = '#' + v;
      if (hexRe.test(v)) { picker.value = v.toLowerCase(); text.value = v; renderPalette(); }
    });
  }
  bindColor(P.color, P.hex); bindColor(P.bg, P.bghex);
  renderPalette();

  /* ---------------- WhatsApp link generator ---------------- */
  var W = { cc: $('[data-wcc]'), num: $('[data-wnum]'), msg: $('[data-wmsg]'), out: $('[data-wout]'), copyBtn: $('[data-wcopy]'), open: $('[data-wopen]') };
  function renderWa() {
    var n = W.num.value.replace(/\D/g, '').replace(/^0+/, ''), cc = W.cc.value;
    if (n.indexOf(cc) === 0 && n.length > cc.length + 7) n = n.slice(cc.length);
    if (n.length < 7) { W.out.textContent = 'اكتب الرقم أولًا'; W.copyBtn.disabled = true; W.open.hidden = true; return; }
    var link = 'https://wa.me/' + cc + n + (W.msg.value.trim() ? '?text=' + encodeURIComponent(W.msg.value.trim()) : '');
    W.out.textContent = link; W.copyBtn.disabled = false; W.open.hidden = false; W.open.href = link;
  }
  [W.cc, W.num, W.msg].forEach(function (el) { el.addEventListener('input', renderWa); });
  W.copyBtn.addEventListener('click', function () { copy(W.out.textContent, 'تم نسخ رابط واتساب'); });

  /* ---------------- CSS snippets (real Wakalati class names) ---------------- */
  var SNIPS = [
    ['اسم المنتج بخط أعرض في البطاقة', 'يطبَّق على كل بطاقات المنتجات.', '.wk-pc__title {\n  font-weight: 700;\n}'],
    ['لون مختلف لسعر المنتج', 'غيّر اللون لما يناسب هويتك.', '.wk-pc__price {\n  color: #c2410c;\n}'],
    ['أزرار البطاقة بحواف دائرية كاملة', '', '.wk-pc__btn {\n  border-radius: 999px;\n}'],
    ['إخفاء زر المفضلة على الجوال', '', '@media (max-width: 767px) {\n  .wk-pc__wishlist { display: none !important; }\n}'],
    ['إخفاء زر «ابدأ مشروعك» على الجوال', 'يبقى ظاهرًا على الكمبيوتر.', '@media (max-width: 767px) {\n  .wk-header__cta { display: none !important; }\n}'],
    ['إخفاء فقاعة الترحيب بجانب زر واتساب', 'الزر نفسه يبقى. أو أوقف «لفت الانتباه» من الإعدادات.', '.wk-wa__teaser {\n  display: none !important;\n}'],
    ['وصف الوكالة في الفوتر بخط أصغر', '', '.wk-footer__description {\n  font-size: 0.95rem;\n  line-height: 1.8;\n}'],
    ['إخفاء أسماء عناصر شريط التنقل السفلي', 'أو أطفئ «عرض أسماء العناصر» من الإعدادات.', '.wk-bnav__label {\n  display: none !important;\n}']
  ];
  $('[data-snips]').innerHTML = SNIPS.map(function (s, i) {
    return '<div class="snip"><div class="snip-head"><div><b>' + esc(s[0]) + '</b>' + (s[1] ? '<small>' + esc(s[1]) + '</small>' : '') + '</div><button class="btn btn-ghost btn-sm" type="button" data-snip="' + i + '">نسخ</button></div><pre><code>' + esc(s[2]) + '</code></pre></div>';
  }).join('');
  $('[data-snips]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-snip]');
    if (b) copy(SNIPS[+b.getAttribute('data-snip')][2], 'تم نسخ الكود');
  });

  /* ---------------- Support form ---------------- */
  $('[data-support]').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (s) { return $(s).value.trim(); };
    var lines = ['مرحبًا، أحتاج مساعدة في ثيم وكالتي', '', 'نوع الطلب: ' + v('[data-s-type]')];
    if (v('[data-s-store]')) lines.push('المتجر: ' + v('[data-s-store]'));
    if (v('[data-s-where]')) lines.push('الصفحة أو القسم: ' + v('[data-s-where]'));
    lines.push('الجهاز: ' + v('[data-s-device]'));
    if (v('[data-s-msg]')) lines.push('', v('[data-s-msg]'));
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
  });

  /* ---------------- Deep links open their details ---------------- */
  function findTarget(hash) {
    if (!hash || hash.length < 2 || !/^#[\w-]+$/.test(hash)) return null;
    return document.getElementById(hash.slice(1));
  }
  function openTarget(hash) {
    var el = findTarget(hash);
    if (el && el.tagName === 'DETAILS') {
      el.hidden = false; el.open = true;
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    }
    return el;
  }
  window.addEventListener('hashchange', function () { openTarget(location.hash); });
  var first = openTarget(location.hash);
  if (first) setTimeout(function () { first.scrollIntoView(); }, 60);

  /* ---------------- Search ---------------- */
  var norm = function (s) {
    return String(s).toLowerCase()
      .replace(/[ً-ْـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ').trim();
  };
  var INDEX = [];
  var push = function (kind, title, text, href, tool) { INDEX.push({ kind: kind, title: title.trim(), text: text.replace(/\s+/g, ' ').trim(), href: href, tool: tool, n: norm(title + ' ' + text) }); };
  $$('.sec').forEach(function (s) { var h = $('h2', s), p = $('.sec-head p:not(.kicker)', s); if (h) push('قسم', h.textContent, p ? p.textContent : '', '#' + s.id); });
  $$('.guide').forEach(function (g) {
    var t = $('.gt b', g).textContent;
    push('شرح', t, $('.gt small', g).textContent + ' · ' + $('.gbody', g).textContent.slice(0, 400), '#' + g.id);
    $$('tr', g).forEach(function (tr) {
      var c = tr.children;
      if (c.length > 1 && c[0].tagName === 'TD') push(t, c[0].textContent, Array.prototype.slice.call(c, 1).map(function (x) { return x.textContent; }).join(' · '), '#' + g.id);
    });
    $$('.bul li, .steps li', g).forEach(function (li) { var b = $('b', li); push(t, b ? b.textContent.replace(/[:：]$/, '') : li.textContent.slice(0, 70), li.textContent, '#' + g.id); });
  });
  BLOCKS.forEach(function (b) {
    push('قسم للرئيسية', b.ar, b.en + ' · ' + b.sum + ' · ' + b.groups.map(function (g) { return g[1].join(' · '); }).join(' · '), '#b-' + b.id);
  });
  $$('.acc details').forEach(function (d, i) {
    if (!d.id) d.id = 'q-' + (i + 1);
    push('سؤال وحل', $('summary', d).textContent, $('p', d).textContent, '#' + d.id);
  });
  tabs.forEach(function (t) { var tool = t.getAttribute('data-tool'); push('أداة', t.textContent, $('#t-' + tool + ' p').textContent, '#tools', tool); });
  $$('.where li').forEach(function (li) { push('رفع الملفات', 'رابط فيديو: ' + $('b', li).textContent, $('span', li).textContent, '#upload'); });
  $$('#t-sizes tbody tr').forEach(function (tr) { push('دليل المقاسات', 'مقاس ' + tr.children[0].textContent, tr.textContent, '#tools', 'sizes'); });
  push('رفع الملفات', 'رفع صورة أو فيديو', 'رابط مباشر CDN mp4 webm ارفع ملف فيديو السلايدر', '#upload');
  push('الدعم', 'تواصل على واتساب', 'دعم مساعدة مشكلة رقم واتساب 966541807586 بريد', '#support');

  var modal = $('[data-search]'), input = $('[data-search-input]'), results = $('[data-search-results]');
  var active = 0, current = [], lastFocus = null;
  var POPULAR = ['فيديو السلايدر', 'زر واتساب', 'الوضع الغامق', 'عروض الكمية', 'شريط التنقل السفلي', 'مقاسات الصور'];
  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      out = out.replace(new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'), '<mark>$1</mark>');
    });
    return out;
  }
  function search(q) {
    var nq = norm(q);
    input.removeAttribute('aria-activedescendant');
    if (!nq) {
      current = [];
      results.innerHTML = '<li class="empty">جرّب: ' + POPULAR.map(function (p) { return '<a href="#" data-q="' + esc(p) + '">' + esc(p) + '</a>'; }).join(' · ') + '</li>';
      return;
    }
    var terms = nq.split(' ');
    current = INDEX.map(function (e) {
      var score = 0, nt = norm(e.title);
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i];
        if (e.n.indexOf(t) < 0) return null;
        score += nt.indexOf(t) >= 0 ? 10 : 2;
        if (nt.indexOf(t) === 0) score += 3;
      }
      if (e.kind === 'شرح' || e.kind === 'قسم للرئيسية' || e.kind === 'أداة') score += 2;
      return { e: e, s: score };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 14).map(function (x) { return x.e; });
    if (!current.length) {
      results.innerHTML = '<li class="empty">لا نتائج لـ «' + esc(q) + '». <a href="' + esc(waLink('عندي سؤال عن: ' + q)) + '" target="_blank" rel="noopener">اسألنا على واتساب</a></li>';
      return;
    }
    var raw = q.trim().split(/\s+/);
    results.innerHTML = current.map(function (e, i) {
      return '<li role="option" id="r-' + i + '" aria-selected="' + (i === 0) + '"><a href="' + e.href + '" data-i="' + i + '"><span class="r-kind">' + esc(e.kind) + '</span><span class="r-title">' + highlight(e.title, raw) + '</span><span class="r-text">' + highlight(e.text.slice(0, 180), raw) + '</span></a></li>';
    }).join('');
    active = 0;
  }
  function setActive(i) {
    var items = $$('li[role=option]', results);
    if (!items.length) return;
    active = (i + items.length) % items.length;
    items.forEach(function (li, k) { li.setAttribute('aria-selected', String(k === active)); });
    items[active].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', 'r-' + active);
  }
  function openSearch() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    input.value = ''; search('');
    setTimeout(function () { input.focus(); }, 20);
  }
  function closeSearch(restore) {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (restore !== false && lastFocus) lastFocus.focus();
  }
  function go(e) {
    closeSearch(false);
    if (e.tool) openTool(e.tool);
    if (location.hash === e.href) openTarget(e.href); else location.hash = e.href;
    var el = findTarget(e.href);
    if (el) setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30);
  }
  $$('[data-search-open]').forEach(function (b) { b.addEventListener('click', openSearch); });
  $$('[data-search-close]').forEach(function (b) { b.addEventListener('click', function () { closeSearch(); }); });
  input.addEventListener('input', function () { search(input.value); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); if (current[active]) go(current[active]); }
  });
  results.addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]');
    if (q) { e.preventDefault(); input.value = q.getAttribute('data-q'); search(input.value); input.focus(); return; }
    var a = e.target.closest('a[data-i]');
    if (a) { e.preventDefault(); go(current[+a.getAttribute('data-i')]); }
  });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if (modal.hidden) openSearch(); else closeSearch(); }
    else if (e.key === '/' && modal.hidden && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    else if (e.key === 'Escape' && !modal.hidden) closeSearch();
  });
})();

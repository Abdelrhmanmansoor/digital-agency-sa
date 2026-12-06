import type { Locale } from "./site";

type Text = Record<Locale, string>;
const text = (ar: string, en: string, fr: string): Text => ({ ar, en, fr });

export type AiSample = {
  file: string;
  alt: Text;
  video?: boolean;
};

type AiProject = {
  id: string;
  category: Text;
  title: Text;
  description: Text;
  keywords: [Text, Text, Text];
  samples: AiSample[];
};

const shot = (file: string, ar: string, en: string, fr: string): AiSample => ({ file, alt: text(ar, en, fr) });
const clip = (file: string, ar: string, en: string, fr: string): AiSample => ({ ...shot(file, ar, en, fr), video: true });

export const aiImage = (file: string) => `/ai-media/${file}.webp`;
export const aiVideo = (file: string) => `/ai-media/${file}.mp4`;

export const AI_PROJECTS: AiProject[] = [
  {
    id: "fashion-campaigns",
    category: text("حملات الأزياء", "Fashion campaigns", "Campagnes de mode"),
    title: text("أزياء في مشاهد تحكي قصة المجموعة", "Fashion editorials in natural settings", "Éditoriaux de mode en lumière naturelle"),
    description: text("ملابس من المجموعة نفسها عبر مشاهد مختلفة، من التراسات الساحلية إلى الحدائق والأقواس الرملية. تُستخدم اللقطات الواسعة للبنرات، وتُبرز اللقطات الأقرب حركة القماش وتفاصيله في منشورات الإطلاق.", "A collection shown across coastal terraces, gardens and sandstone archways. Wide compositions work as launch banners, while tighter shots show fabric and movement for social posts.", "Une collection mise en scène entre terrasses côtières, jardins et arches de grès. Les plans larges servent aux bannières de lancement, les vues rapprochées aux publications qui mettent le tissu en valeur."),
    keywords: [
      text("تصميم حملة أزياء بالذكاء الاصطناعي", "AI fashion campaign design", "Campagne de mode par IA"),
      text("صور لايف ستايل للملابس", "Lifestyle fashion photography", "Photos lifestyle de vêtements"),
      text("تصميم بنرات إطلاق مجموعة أزياء", "Collection launch banners", "Bannières de lancement de collection"),
    ],
    samples: [
      shot("fashion-hero", "إطلالة بنفسجية وسط الأعشاب في ضوء الغروب", "Lavender outfit in a field at sunset", "Tenue lavande dans un champ au coucher du soleil"),
      shot("fashion-coast", "إطلالة وردية على تراس يطل على البحر", "Pink outfit on a seaside terrace", "Tenue rose sur une terrasse en bord de mer"),
      shot("fashion-olive", "إطلالة زيتونية في ممر حجري", "Olive outfit in a stone passage", "Tenue olive dans un passage en pierre"),
      shot("fashion-terrace", "إطلالة وردية بإضاءة ذهبية", "Pink outfit in golden light", "Tenue rose en lumière dorée"),
      shot("fashion-evening", "إطلالة عنابية بجوار رفوف خشبية", "Burgundy outfit beside wooden shelving", "Tenue bordeaux près d’étagères en bois"),
      shot("fashion-steps", "إطلالة بيضاء على درج داخل قوس حجري", "White outfit on stairs framed by a stone arch", "Tenue blanche dans un escalier sous une arche de pierre"),
    ],
  },
  {
    id: "perfume-photography",
    category: text("تصوير العطور", "Perfume photography", "Photographie de parfums"),
    title: text("صور عطور تُبرز الزجاج واللون والمكوّنات", "Perfume photography built around the bottle", "Photographies centrées sur le flacon"),
    description: text("لقطات قريبة لزجاجات العطر، مع انعكاسات على الزجاج ومشاهد مستوحاة من القماش والرمل والمكوّنات العطرية. تصلح المعالجات المختلفة لصورة المنتج الرئيسية أو لمادة إطلاق تستند إلى هوية العطر.", "Close-ups of fragrance bottles use glass reflections, fabric, sand and ingredient-inspired styling. Each treatment can serve as a product hero or a launch visual.", "Des gros plans de flacons jouent avec les reflets, le tissu, le sable et les ingrédients. Chaque mise en scène peut servir de visuel produit ou de lancement."),
    keywords: [
      text("تصوير عطور بالذكاء الاصطناعي", "AI perfume product photography", "Photographie de parfum par IA"),
      text("صور زجاجات العطر للمتجر الإلكتروني", "Perfume bottle images for e-commerce", "Visuels de flacons pour le e-commerce"),
      text("تصميم صور إطلاق عطر جديد", "Fragrance launch photography", "Visuels de lancement de parfum"),
    ],
    samples: [
      shot("perfume-hero", "زجاجة عطر SOVAN على قاعدة حجرية تحت ضوء دافئ", "SOVAN perfume bottle on a stone plinth in warm light", "Flacon SOVAN sur un socle en pierre en lumière chaude"),
      shot("perfume-green", "عطر أمام خلفية خضراء بإضاءة جانبية", "Perfume against a green backdrop with side lighting", "Parfum sur fond vert éclairé de côté"),
      shot("perfume-ingredients", "زجاجة عطر بين شرائح الحمضيات والأخشاب", "Perfume bottle surrounded by citrus and wood", "Flacon entouré d’agrumes et de bois"),
      shot("perfume-sand", "زجاجة عطر على تموجات الرمل", "Perfume bottle on rippled sand", "Flacon sur des ondulations de sable"),
      shot("perfume-hand", "لقطة استخدام لزجاجة العطر في اليد", "Fragrance bottle held in a hand", "Flacon de parfum tenu à la main"),
      shot("perfume-silk", "زجاجة عطر بجوار قماش فاتح", "Perfume bottle beside light fabric", "Flacon près d’un tissu clair"),
    ],
  },
  {
    id: "abaya-campaign",
    category: text("العبايات", "Abayas", "Abayas"),
    title: text("تصوير العبايات وإعلانات اليوم الوطني", "Abaya photography and National Day ads", "Photos d’abayas et visuels de fête nationale"),
    description: text("لقطات كاملة لإبراز القصّة والطول، ولقطات تُظهر الدانتيل وطريقة انسياب القماش. تضم المجموعة كذلك تصاميم عمودية لليوم الوطني السعودي يمكن عرضها في الستوري أو ضمن حملة موسمية.", "Full-length shots show cut and fit, while closer details highlight lace and drape. The collection also includes vertical designs for a Saudi National Day promotion.", "Les vues en pied montrent la coupe, tandis que les détails révèlent la dentelle et le tombé. La série comprend aussi des visuels verticaux pour la fête nationale saoudienne."),
    keywords: [
      text("تصوير عبايات بالذكاء الاصطناعي", "AI abaya photography", "Photographie d’abayas par IA"),
      text("تصميم إعلان اليوم الوطني السعودي", "Saudi National Day ad design", "Visuel pour la fête nationale saoudienne"),
      text("تصوير تفاصيل الأقمشة لمتاجر العبايات", "Fabric detail photography for abaya stores", "Photographie des tissus pour boutiques d’abayas"),
    ],
    samples: [
      shot("abaya-hero", "عباية عنابية بتطريز دانتيل في استوديو بلون رملي", "Burgundy lace abaya in a sand-toned studio", "Abaya bordeaux en dentelle dans un studio aux tons sable"),
      clip("abaya-stadium-runway", "فيديو أفقي للعبايات على منصة عرض افتراضية داخل ملعب بإضاءة خضراء", "Widescreen abaya film on a virtual runway inside a green-lit stadium", "Film horizontal d’abayas sur un podium virtuel dans un stade éclairé en vert"),
      clip("abaya-stadium-vertical", "فيديو عمودي لإطلالات عبايات على منصة افتراضية بإضاءة خضراء", "Vertical abaya looks on a virtual green-lit runway", "Tenues d’abayas en format vertical sur un podium virtuel éclairé en vert"),
      clip("abaya-green-stage", "إطلالات بيج وصفراء على منصة عرض بتصميم أخضر", "Beige and yellow looks on a green-themed runway", "Tenues beige et jaune sur un podium aux tons verts"),
      clip("abaya-neutral-gallery", "إطلالات عبايات سوداء وبيج في ممر بإضاءة هادئة", "Black and beige abaya looks in a softly lit gallery", "Abayas noire et beige dans une galerie à l’éclairage doux"),
      clip("abaya-emerald-film", "فيديو عباية خضراء داكنة بلقطات كاملة وتفاصيل قريبة", "Dark green abaya film with full-length views and close-ups", "Film d’une abaya vert foncé, en pied et en gros plan"),
      clip("abaya-burgundy", "إعلان عباية عنابية بتفاصيل دانتيل", "Burgundy lace abaya ad", "Publicité pour une abaya bordeaux en dentelle"),
      clip("abaya-beige", "إعلان عباية بيج يُظهر الخامة من قرب", "Beige abaya ad with fabric close-ups", "Publicité d’abaya beige avec gros plans sur le tissu"),
      clip("abaya-black", "فيديو عرض لعباية سوداء", "Black abaya fashion clip", "Vidéo de présentation d’une abaya noire"),
      clip("abaya-ivory", "فيديو موسمي لعباية عاجية", "Seasonal ivory abaya video", "Vidéo saisonnière d’une abaya ivoire"),
      clip("abaya-outdoors", "فيديو عباية فاتحة في مشهد خارجي", "Light-colored abaya in an outdoor video", "Abaya claire dans une vidéo en extérieur"),
      clip("abaya-seasonal", "مقطع تشكيلة عبايات من حملة موسمية", "Abaya collection video from a seasonal campaign", "Vidéo de collection d’abayas d’une campagne saisonnière"),
      ...[1, 2, 4, 3, 5, 6, 7].map((n) => shot(`abaya-${n}`, `تصميم عمودي لعباية ضمن حملة اليوم الوطني، لقطة ${n}`, `Vertical National Day abaya design, frame ${n}`, `Visuel vertical d’abaya pour la fête nationale, vue ${n}`)),
    ],
  },
  {
    id: "fashion-catalog",
    category: text("كتالوج المتجر", "Store catalog", "Catalogue boutique"),
    title: text("كتالوج ملابس بإضاءة موحّدة", "A consistent e-commerce fashion catalog", "Catalogue de mode e-commerce cohérent"),
    description: text("خلفيات استوديو محايدة ولقطات كاملة لتسهيل المقارنة بين الألوان، مع صور أقرب تبين الخامة. اتجاه بصري يصلح لصفحات المنتجات في سلة وزد ولتنظيم صور المجموعة داخل التصنيف.", "Neutral studio backdrops and full-length views make colorways easier to compare. Detail shots show fabric texture for Salla and Zid product galleries.", "Des fonds neutres et des vues en pied facilitent la comparaison des coloris. Des gros plans mettent en valeur les matières dans les fiches Salla et Zid."),
    keywords: [
      text("تصوير ملابس للمتاجر الإلكترونية", "Clothing photography for online stores", "Photographie de vêtements pour boutiques en ligne"),
      text("تصميم كتالوج ملابس بالذكاء الاصطناعي", "AI fashion catalog design", "Création de catalogue de mode par IA"),
      text("صور منتجات لمتاجر سلة وزد", "Product images for Salla and Zid stores", "Visuels produits pour Salla et Zid"),
    ],
    samples: [
      shot("catalog-coral", "ملابس باللون المرجاني على خلفية استوديو بيضاء", "Coral outfit against a white studio set", "Tenue corail dans un studio blanc"),
      shot("catalog-white", "إطلالة بيضاء كاملة على خلفية محايدة", "Full white outfit on a neutral set", "Tenue blanche en pied sur fond neutre"),
      shot("catalog-blue", "إطلالة زرقاء على خلفية استوديو بيضاء", "Blue outfit against a white studio set", "Tenue bleue dans un studio blanc"),
      shot("catalog-green", "إطلالة خضراء في أثناء الحركة", "Green outfit shown in motion", "Tenue verte en mouvement"),
      shot("catalog-look", "ثلاث إطلالات ملونة في صورة جماعية", "Three colorways in one group portrait", "Trois coloris dans un portrait de groupe"),
      shot("fabric-detail", "لقطة قريبة لملمس القماش الرمادي", "Detail of the grey fabric texture", "Gros plan sur la texture du tissu gris"),
    ],
  },
  {
    id: "fashion-video",
    category: text("فيديوهات الأزياء", "Fashion films", "Films de mode"),
    title: text("فيديوهات قصيرة تعرض حركة الملابس", "Short fashion films that show how fabric moves", "Films courts qui montrent le mouvement des tissus"),
    description: text("مقاطع عمودية لمجموعة أزياء، من مشاهد منصة العرض والإطلالات المتتابعة إلى الكادرات الخارجية. يُظهر تغيير المسافة وحركة الكاميرا القصّة والخامة ضمن فيديوهات مناسبة للريلز وتيك توك وسناب.", "Vertical cuts show runway looks, outfit changes and outdoor scenes. Different distances and camera moves show silhouette and texture for Reels, TikTok and Snapchat.", "Des montages verticaux alternent défilé, changements de tenues et décors extérieurs. La caméra révèle la silhouette et la texture pour Reels, TikTok et Snapchat."),
    keywords: [
      text("فيديو أزياء بالذكاء الاصطناعي", "AI fashion video production", "Production vidéo de mode par IA"),
      text("تصميم ريلز لماركات الملابس", "Fashion Reels for clothing brands", "Reels pour marques de vêtements"),
      text("تحريك صور الملابس للإعلانات", "Animate fashion product images for ads", "Animer des visuels de vêtements pour la publicité"),
    ],
    samples: [
      clip("runway", "فيديو عرض إطلالة SOVAN على منصة أزياء", "SOVAN outfit in a runway video", "Tenue SOVAN dans une vidéo de défilé"),
      clip("collection", "فيديو عمودي ينتقل بين إطلالات المجموعة", "Vertical video transitioning between outfits", "Vidéo verticale passant d’une tenue à l’autre"),
      clip("fashion-garden-looks", "فيديو يعرض إطلالات بألوان مختلفة بين أقواس الحديقة", "Different colorways shown in a film set among garden arches", "Film de plusieurs coloris sous les arches d’un jardin"),
      clip("details", "لقطات متحركة مقرّبة لخامة الملابس", "Moving close-ups of clothing texture", "Gros plans animés sur la matière du vêtement"),
      clip("fashion-film", "فيديو أزياء عند الغروب بين ممرات معمارية", "Fashion film in architectural walkways at sunset", "Film de mode dans des passages architecturaux au coucher du soleil"),
      clip("fashion-packaging", "فيديو فتح التغليف وعرض ألوان الملابس من قرب", "Fashion unboxing clip with close-ups of the different colorways", "Vidéo de déballage présentant plusieurs coloris en gros plan"),
      clip("fashion-arched-gallery-looks", "فيديو مجموعة أزياء بإطلالات متعددة في رواق مقوّس", "Multiple outfit looks in a fashion film set in an arched gallery", "Plusieurs tenues dans un film de mode tourné dans une galerie à arches"),
      clip("fashion-seaside", "فيديو لإطلالة كحلية على شاطئ", "Navy look in a seaside fashion clip", "Tenue bleu marine en bord de mer"),
      clip("fashion-vineyard", "فيديو إطلالة عنابية وسط الحقول", "Burgundy look set in a field", "Tenue bordeaux dans un champ"),
      clip("fashion-sunlight", "فيديو إطلالة صفراء في ضوء النهار", "Yellow look in a daylight fashion clip", "Tenue jaune en lumière naturelle"),
    ],
  },
  {
    id: "embroidered-fashion",
    category: text("أزياء مطرّزة", "Embroidered fashion", "Mode brodée"),
    title: text("أفلام العبايات والأزياء المطرّزة", "Embroidered fashion and abaya films", "Films d’abayas et de vêtements brodés"),
    description: text("مقاطع عمودية تعرض القطع المطرّزة بألوان عاجية وكحلية وعنابية وزيتونية. تتنقل اللقطات بين الساحات والأروقة الحجرية وتجعل حركة القماش واضحة أثناء المشي، بينما تكشف اللقطات القريبة تفاصيل التطريز على الأكمام والحواف.", "Vertical films show embroidered garments in ivory, navy, burgundy and olive. Stone courtyards and arcades frame the movement of the fabric, while close-ups show the embroidery at sleeves and hems.", "Des films verticaux présentent des vêtements brodés en ivoire, bleu marine, bordeaux et olive. Les cours et les arcades de pierre mettent en valeur le mouvement du tissu, tandis que les gros plans révèlent les broderies aux manches et aux ourlets."),
    keywords: [
      text("تصوير عبايات مطرّزة بالذكاء الاصطناعي", "AI embroidered abaya video production", "Production vidéo d’abayas brodées par IA"),
      text("إنتاج فيلم إطلاق تشكيلة عبايات", "Abaya collection launch film", "Film de lancement d’une collection d’abayas"),
      text("فيديو كتالوج لإبراز تطريز الأزياء", "Fashion catalog video highlighting embroidery", "Vidéo de catalogue mettant en valeur la broderie"),
    ],
    samples: [
      clip("embroidery-colorways", "مونتاج لإطلالات سوداء وكحلية وزيتونية في ممرات وساحات حجرية", "Montage of black, navy and olive looks in stone walkways and courtyards", "Montage de tenues noires, bleu marine et olive dans des passages et cours de pierre"),
      clip("embroidery-ivory-detail", "لقطة مقرّبة لتطريز قطعة عاجية بإضاءة دافئة", "Close-up of embroidery on an ivory garment in warm light", "Gros plan sur la broderie d’un vêtement ivoire en lumière chaude"),
      clip("embroidery-navy-arcade", "إطلالة كحلية مطرّزة أثناء المشي بين الأقواس", "Embroidered navy look in motion beneath stone arches", "Tenue bleu marine brodée en mouvement sous des arches"),
      clip("embroidery-dark-detail", "لقطات أمامية مقرّبة لتفاصيل قطعة داكنة مطرّزة", "Front-facing close-ups of a dark embroidered garment", "Gros plans de face sur un vêtement sombre brodé"),
      clip("embroidery-olive-square", "إطلالة زيتونية كاملة أثناء المشي في ساحة حجرية", "Full-length olive outfit walking across a stone square", "Tenue olive en pied traversant une place pavée"),
      clip("embroidery-navy-square", "تفاصيل حواف قطعة كحلية مطرّزة في ساحة خارجية", "Embroidered navy trim shown in an outdoor square", "Détails des bordures brodées bleu marine sur une place extérieure"),
      clip("embroidery-olive-arcade", "قطعة زيتونية واسعة تحت أروقة حجرية مضاءة", "Flowing olive garment under sunlit stone arcades", "Vêtement olive fluide sous des arcades de pierre ensoleillées"),
      clip("embroidery-black-square", "إطلالة سوداء وبيضاء بكادر كامل في ساحة", "Full-length black-and-white outfit in a square", "Tenue noire et blanche en pied sur une place"),
      clip("embroidery-burgundy-walk", "إطلالة عنابية تنتقل من الرواق إلى الساحة", "Burgundy outfit moving from an arcade into a plaza", "Tenue bordeaux passant d’une arcade à une place"),
      clip("embroidery-burgundy-square", "لقطات أمامية وجانبية لإطلالة عنابية في ضوء النهار", "Front and side views of a burgundy outfit in daylight", "Vues de face et de profil d’une tenue bordeaux en plein jour"),
      clip("embroidery-ivory-square", "إطلالة عاجية مطرّزة بلقطات كاملة وقريبة في الساحة", "Full-length and close views of an embroidered ivory outfit in a courtyard", "Vues en pied et gros plans d’une tenue ivoire brodée dans une cour"),
      clip("embroidery-emerald-interior", "لقطة تفصيلية لقطعة خضراء داكنة أثناء الجلوس", "Seated detail shot of a dark green garment", "Détail d’un vêtement vert foncé en position assise"),
      clip("fashion-black-lace", "إطلالة سوداء بتفاصيل دانتيل أمام ستائر خضراء", "Black lace outfit in front of green curtains", "Tenue noire en dentelle devant des rideaux verts"),
      clip("fashion-desert-arch", "إطلالة خضراء تحت قوس صخري بإضاءة غروب", "Green outfit under a rock arch at sunset", "Tenue verte sous une arche rocheuse au coucher du soleil"),
      clip("fashion-pink-embroidery", "إطلالة وردية مطرّزة داخل إطار مقوّس", "Embroidered pink outfit framed by an arch", "Tenue rose brodée encadrée par une arche"),
      clip("fashion-gold-window", "إطلالة بلون رملي قرب نافذة بإضاءة ذهبية", "Sand-toned outfit beside a window in golden light", "Tenue couleur sable près d’une fenêtre en lumière dorée"),
      clip("fashion-neutral-green-duo", "إطلالتان بعباءتين خضراء وبيج في مشهد واحد", "Green and beige abaya looks together in one scene", "Abayas verte et beige réunies dans une même scène"),
      clip("fashion-knit-closeup", "لقطة يد على قماش وردي تُظهر ملمس النسيج من قرب", "Hand on pink fabric showing the knit texture up close", "Main sur un tissu rose révélant la texture de la maille en gros plan"),
      clip("fashion-elevator-look", "إطلالة بيج في مشهد مصعد بإضاءة دافئة", "Beige outfit in a warmly lit elevator scene", "Tenue beige dans un ascenseur en lumière chaude"),
      clip("fashion-ivory-backdrop", "إطلالة عاجية أمام خلفية منحوتة بتدرجات ذهبية", "Ivory outfit against a sculpted backdrop in gold tones", "Tenue ivoire devant un décor sculpté aux tons dorés"),
      clip("embroidery-black-patio", "إطلالة سوداء مطرّزة في فناء بجوار النباتات", "Black embroidered outfit in a plant-lined courtyard", "Tenue noire brodée dans une cour bordée de plantes"),
    ],
  },
  {
    id: "fashion-unboxing",
    category: text("تغليف وفتح الطلب", "Packaging and unboxing", "Emballage et déballage"),
    title: text("فيديوهات تغليف وفتح طلبات الأزياء", "Fashion packaging and unboxing films", "Films d’emballage et de déballage de vêtements"),
    description: text("لقطات من أعلى تُظهر ترتيب القطعة المطويّة، وفتح الصندوق أو حقيبة SOVAN، ثم لفّ ورق التغليف وربط الشريط. تعرض المقاطع تفاصيل تجربة استلام الطلب، من شكل الهدية إلى الخامة داخل العبوة.", "Overhead clips show a folded garment arranged in a box or SOVAN bag, with tissue paper and ribbon. The films show what the customer sees when the order arrives, from the gift wrap to the fabric inside.", "Des plans vus du dessus montrent le vêtement plié dans une boîte ou un sac SOVAN, avec papier de soie et ruban. Les vidéos présentent ce que le client découvre à la réception, de l’emballage au tissu."),
    keywords: [
      text("تصميم فيديو فتح طلب ملابس بالذكاء الاصطناعي", "AI clothing unboxing video production", "Vidéo de déballage de vêtements par IA"),
      text("تصوير تغليف هدايا لمتاجر العبايات", "Gift packaging video for abaya stores", "Vidéo d’emballage cadeau pour boutiques d’abayas"),
      text("فيديو تجربة استلام الطلب للمتجر الإلكتروني", "Order unboxing video for an online store", "Vidéo de réception de commande pour boutique en ligne"),
    ],
    samples: [
      clip("packaging-sovan-bag", "فتح التغليف وإخراج قطعة عنابية بجوار حقيبة SOVAN", "Unwrapping a burgundy garment beside a SOVAN bag", "Déballage d’un vêtement bordeaux à côté d’un sac SOVAN"),
      clip("packaging-folded-garment", "لقطة من أعلى لفتح صندوق وعرض قطعة مطويّة مطرّزة", "Overhead shot opening a box to reveal a folded embroidered garment", "Vue de dessus d’une boîte ouverte révélant un vêtement brodé plié"),
      clip("packaging-tissue", "تنسيق ورق التغليف حول قطعة أزياء بجوار حقيبة SOVAN", "Arranging wrapping paper around a garment beside a SOVAN bag", "Mise en place du papier autour d’un vêtement à côté d’un sac SOVAN"),
      clip("packaging-gift-wrap", "ترتيب علبة أزياء وربطها بشريط داكن على طاولة التغليف", "Arranging a fashion gift box and tying it with a dark ribbon", "Préparation d’un coffret de vêtements et nouage d’un ruban foncé"),
      clip("packaging-ribbon", "لقطة قصيرة لطي ورق التغليف وعقد الشريط", "Short clip of folding wrapping paper and tying the ribbon", "Vidéo courte du pliage du papier et du nouage du ruban"),
      clip("packaging-gift-bag", "لقطات قريبة لتفاصيل تجهيز طلب هدية مع حقيبة SOVAN", "Close-ups of preparing a gift order with a SOVAN bag", "Gros plans sur la préparation d’une commande cadeau avec un sac SOVAN"),
    ],
  },
  {
    id: "fashion-lifestyle-films",
    category: text("فيديوهات لايف ستايل للأزياء", "Fashion lifestyle films", "Films lifestyle de mode"),
    title: text("إعلانات أزياء في مشاهد يومية", "Fashion ads in everyday settings", "Publicités de mode en situation quotidienne"),
    description: text("فيديوهات أزياء بالذكاء الاصطناعي تُظهر القطع في مشاهد استعداد أمام المرآة، وبين الممرات، وفي صالات استقبال بإضاءات مختلفة. تتناوب اللقطات الكاملة مع الكادرات القريبة لإظهار القصّة والخامة في سياق الاستخدام.", "AI fashion films show looks while getting ready at a mirror, moving through corridors and walking through a lobby in changing light. Full-length views and close-ups show fit and fabric in context.", "Des films de mode par IA présentent les tenues devant un miroir, dans des couloirs et dans des halls aux éclairages variés. Les plans en pied et les gros plans révèlent la coupe et le tissu en situation."),
    keywords: [
      text("إنتاج فيديو لايف ستايل لماركة ملابس", "Lifestyle video production for a clothing brand", "Production vidéo lifestyle pour une marque de vêtements"),
      text("تصميم إعلان أزياء بمشاهد استخدام يومية", "Fashion ads showing everyday wear", "Publicité de mode mettant en scène le quotidien"),
      text("فيديو عمودي لتشكيلة ملابس للمتجر", "Vertical collection film for a fashion store", "Film vertical de collection pour une boutique de mode"),
    ],
    samples: [
      clip("lifestyle-vanity-red", "إطلالة حمراء أمام مرآة مضاءة مع انتقال لإطلالة فاتحة", "Red outfit at a lit vanity with a transition to a lighter look", "Tenue rouge devant une coiffeuse éclairée, avec transition vers une tenue claire"),
      clip("lifestyle-sunlit-arches", "إطلالات وردية وبيضاء وبنفسجية بين أقواس فاتحة", "Pink, white and lavender looks among light-colored arches", "Tenues roses, blanches et lavande entre des arches claires"),
      clip("lifestyle-warm-interior", "إطلالات بنفسجية ومحايدة ووردية في مشهد داخلي دافئ", "Lavender, neutral and pink looks in a warm interior", "Tenues lavande, neutres et roses dans un intérieur chaleureux"),
      clip("lifestyle-dressing-room", "مشاهد تجهيز الإطلالات أمام المرايا من الجلوس إلى الكادر الكامل", "Dressing-room scenes moving from seated views to full-length looks", "Scènes de préparation devant les miroirs, des vues assises aux plans en pied"),
      clip("lifestyle-door-transitions", "انتقالات عند الأبواب بين إطلالات حمراء وخضراء", "Doorway transitions between red and green outfits", "Transitions aux portes entre des tenues rouges et vertes"),
      clip("lifestyle-hotel-entrance", "فيديو أزياء في مدخل بإضاءة دافئة وسجادة حمراء", "Fashion film in a warmly lit lobby with a red carpet", "Film de mode dans un hall éclairé de tons chauds et doté d’un tapis rouge"),
    ],
  },
  {
    id: "fashion-promotions",
    category: text("إعلانات الأزياء", "Fashion ads", "Publicités de mode"),
    title: text("إعلانات إطلاق مجموعات الأزياء والجمعة البيضاء", "Fashion launches and White Friday ads", "Lancements de collections et publicités White Friday"),
    description: text("فيديوهات إطلاق لمجموعة بألوان وردية على خلفيات زهرية، مع لقطات قريبة تظهر القصّة والقماش. وتضم المجموعة أيضًا نماذج أرشيفية لإعلانات الجمعة البيضاء تعرض أكثر من إطلالة في فيديو واحد.", "Launch videos show pink collection pieces against a floral set, with close-ups of cut and fabric. The collection also includes archived White Friday ads that present multiple looks in one video.", "Des vidéos de lancement présentent des pièces roses dans un décor floral, avec des gros plans sur la coupe et le tissu. La série inclut aussi des publicités White Friday d’archives réunissant plusieurs tenues dans une vidéo."),
    keywords: [
      text("تصميم إعلان إطلاق مجموعة ملابس", "Clothing collection launch ad design", "Création d’une publicité de lancement de collection"),
      text("تصميم فيديو الجمعة البيضاء لمتجر أزياء", "White Friday video for a fashion store", "Vidéo White Friday pour une boutique de mode"),
      text("إنتاج فيديوهات ريلز لإعلانات الأزياء", "Fashion ad production for Reels", "Production de publicités de mode pour Reels"),
    ],
    samples: [
      clip("fashion-white-friday", "إعلان أرشيفي للجمعة البيضاء يعرض إطلالات زرقاء وذهبية", "Archived White Friday ad featuring blue and gold looks", "Publicité White Friday d’archive présentant des tenues bleues et dorées"),
      clip("fashion-rose-sleeveless", "لقطات مقرّبة وكاملة لطقم وردي بلا أكمام في استوديو بديكور زهري", "Close and full-length views of a sleeveless pink set in a floral studio", "Plans rapprochés et en pied d’un ensemble rose sans manches dans un studio floral"),
      clip("fashion-magenta-collection", "فيديو لإطلالة وردية زاهية وسط الزهور", "Bright pink look in a flower-filled setting", "Tenue rose vif dans un décor fleuri"),
      clip("fashion-blush-dress", "فستان وردي فاتح مع لقطة مقرّبة لخط العنق", "Blush pink dress with a close-up of the neckline", "Robe rose poudré avec un gros plan sur l’encolure"),
      clip("fashion-rose-set", "عرض طقم وردي بقصّة منسدلة في استوديو", "Flowing pink set shown in a studio", "Ensemble rose fluide présenté en studio"),
      clip("fashion-pink-white-set", "إطلالة تجمع توب وردي وقطعة بيضاء في استوديو بديكور زهري", "Pink top and white separates in a floral studio", "Haut rose et pièce blanche dans un studio au décor floral"),
      clip("fashion-rose-knit-set", "طقم محبوك وردي بكمّ طويل مع لقطات مقرّبة للياقة والخامة", "Long-sleeve pink knit set with close-ups of the neckline and fabric", "Ensemble rose à manches longues en maille, avec gros plans sur le col et la matière"),
      clip("fashion-white-friday-colorways", "نسخة أرشيفية للجمعة البيضاء تجمع إطلالات زرقاء وبيج ووردية", "Archived White Friday edit combining blue, beige and pink looks", "Montage White Friday d’archive avec des tenues bleues, beiges et roses"),
    ],
  },
  {
    id: "brand-visuals",
    category: text("أفلام الهوية البصرية", "Brand films", "Films de marque"),
    title: text("أفلام وأفكار إعلانية لهوية SOVAN", "Brand films and advertising concepts for SOVAN", "Films et concepts publicitaires pour SOVAN"),
    description: text("تصوّرات إعلانية لظهور هوية SOVAN على لوحة كبيرة وفي مشهد بمنطاد فوق الصحراء وعلى مساحات داخلية. وتعرض المقاطع أيضًا الهوية على القماش وحقيبة التسوق والكتالوج المطبوع.", "Advertising concepts place the SOVAN identity on a large billboard, in a desert balloon scene and across interior spaces. The films also show the identity on fabric, a shopping bag and a printed catalog.", "Des concepts publicitaires mettent en scène l’identité SOVAN sur un grand panneau, une montgolfière dans le désert et des espaces intérieurs. Les films la déclinent aussi sur du tissu, un sac et un catalogue imprimé."),
    keywords: [
      text("إنتاج فيلم هوية بصرية بالذكاء الاصطناعي", "AI brand film production", "Production de film de marque par IA"),
      text("تصميم تصور إعلان خارجي لعلامة أزياء", "Outdoor advertising concept for a fashion brand", "Concept de publicité extérieure pour une marque de mode"),
      text("فيديو موك أب لكتالوج وهوية مطبوعة", "Printed catalog and brand identity mockup video", "Vidéo de maquette pour catalogue et identité imprimée"),
    ],
    samples: [
      clip("brand-desert-balloon", "تصوّر لمنطاد يحمل شعار SOVAN فوق مشهد صحراوي", "Concept of a SOVAN-branded balloon over a desert landscape", "Concept d’une montgolfière aux couleurs de SOVAN au-dessus du désert"),
      clip("brand-escalator-art", "تصوّر لهوية SOVAN وصور أزياء على درجات سلّم متحرك", "SOVAN branding and fashion imagery applied to escalator steps", "Identité SOVAN et photos de mode mises en scène sur les marches d’un escalator"),
      clip("brand-city-billboard", "تصوّر للوحة SOVAN على واجهة مبنى في المدينة", "Concept for a SOVAN billboard on an urban building", "Concept d’un panneau SOVAN sur la façade d’un immeuble en ville"),
      clip("brand-fabric-mark", "شعار SOVAN على راية قماشية في مشهد خارجي", "SOVAN logo on a fabric banner outdoors", "Logo SOVAN sur une bannière en tissu à l’extérieur"),
      clip("brand-draped-reveal", "فيديو أفقي يكشف الشعار وتكوينًا مغطى بقماش على خلفية داكنة", "Landscape film revealing a logo and fabric-draped display on a dark set", "Vidéo horizontale révélant un logo et une composition drapée sur fond sombre"),
      clip("brand-magazine-cover", "عرض غلاف مجلة أزياء SOVAN بجوار كوب قهوة", "SOVAN fashion magazine cover shown beside a cup of coffee", "Couverture du magazine de mode SOVAN près d’une tasse de café"),
      clip("brand-catalog-spread", "تقليب صفحات كتالوج SOVAN واستعراض تنسيق إطلالات الأزياء", "Browsing a SOVAN catalog and its fashion layouts", "Feuilletage d’un catalogue SOVAN et de ses mises en page de mode"),
      clip("brand-printing-press", "لقطة خروج صفحات مصوّرة من آلة الطباعة", "Illustrated pages coming off a printing press", "Pages illustrées sortant d’une presse d’impression"),
      clip("brand-bag-studio", "استعراض شعار SOVAN على حقيبة التسوق مع لقطات للإطلالات في الاستوديو", "SOVAN shopping bag branding paired with studio fashion looks", "Identité SOVAN sur un sac de boutique, associée à des tenues en studio"),
      clip("brand-bag-arcade", "حقيبة SOVAN مع إطلالات متعددة في ممر بأقواس حجرية", "SOVAN shopping bag paired with multiple looks in a stone arcade", "Sac SOVAN associé à plusieurs tenues sous des arcades de pierre"),
      clip("brand-shopping-bag", "حقيبة تسوق SOVAN ضمن مشهد أزياء بإطلالة بيضاء", "SOVAN shopping bag in a fashion scene with a white look", "Sac SOVAN dans une scène de mode avec une tenue blanche"),
    ],
  },
  {
    id: "perfume-ads",
    category: text("إعلانات العطور", "Perfume ads", "Publicités de parfums"),
    title: text("فيديوهات عطور من اللقطة الأولى إلى العرض", "Perfume films from product reveal to offer", "Films de parfum, de la découverte à l’offre"),
    description: text("إعلانات عمودية لعطور منها لولو وشيلمان، تتنوّع بين لقطات الاستخدام، واستعراض العبوة، ومشاهد تُظهر المكوّنات. تضم المجموعة نسخًا لنشر المنتج ونسخًا لحملات وعروض سابقة.", "Vertical fragrance ads include Lulu and Shailman, with lifestyle scenes, packaging close-ups and ingredient-led shots. The collection features product reveals and past promotional cuts.", "Des publicités verticales, notamment pour Lulu et Shailman, combinent scènes d’usage, gros plans de packaging et évocations des ingrédients. La série réunit des lancements et d’anciennes promotions."),
    keywords: [
      text("تصميم إعلان عطر بالذكاء الاصطناعي", "AI perfume ad production", "Création de publicité de parfum par IA"),
      text("إنتاج فيديو ترويجي لمتجر عطور", "Promotional video for perfume stores", "Vidéo promotionnelle pour parfumeries"),
      text("فيديوهات ريلز وسناب للعطور", "Perfume Reels and Snapchat ads", "Reels et publicités Snapchat pour parfums"),
    ],
    samples: [
      clip("lulu-editorial", "إعلان عمودي لعطر لولو في مشهد بإضاءة نهارية", "Vertical Lulu perfume ad in a daylight setting", "Publicité verticale Lulu en lumière naturelle"),
      clip("perfume-motion", "فيديو لعطر تحيط به شرائح الحمضيات", "Fragrance film surrounded by citrus slices", "Film de parfum entouré de tranches d’agrumes"),
      clip("perfume-golden-film", "فيلم عطر بإضاءة ذهبية ولقطات قريبة للعبوة والاستخدام", "Golden-lit fragrance film with close-ups of the bottle and its use", "Film de parfum en lumière dorée, avec des gros plans sur le flacon et son utilisation"),
      clip("lulu-offer", "فيديو لزجاجة لولو على طاولة مضاءة", "Lulu fragrance video on a softly lit table", "Vidéo du flacon Lulu sur une table éclairée"),
      clip("lulu-promo", "إعلان لولو بلقطات للزجاجة في اليد", "Lulu ad with handheld fragrance shots", "Publicité Lulu avec le flacon tenu à la main"),
      clip("shailman", "فيديو شيلمان يعرض زجاجة عطر في ضوء دافئ", "Shailman video showing a fragrance bottle in warm light", "Vidéo Shailman présentant un flacon en lumière chaude"),
      clip("perfume-launch", "فيديو يستعرض عبوة عطر SOVAN وزجاجاته", "SOVAN fragrance packaging and bottle reveal", "Présentation du coffret et des flacons SOVAN"),
      clip("perfume-amber-film", "فيلم عطر بانتقالات ناعمة بين الزجاجة ولقطات الاستخدام", "Fragrance film with soft transitions between product and lifestyle shots", "Film de parfum aux transitions douces entre le flacon et les scènes d’utilisation"),
      clip("perfume-experience", "إعلان عطر يركّز على لحظة تجربة الرائحة", "Fragrance ad centered on the moment of trying the scent", "Publicité de parfum centrée sur la découverte de la fragrance"),
      clip("perfume-display", "لقطات عطور على طاولة العرض مع فتح العبوة", "Perfume display and product reveal on a table", "Présentation de parfums et ouverture du coffret sur une table"),
      clip("perfume-duo", "إعلان سابق يضم زجاجتين من عطور SOVAN", "Past campaign featuring two SOVAN perfumes", "Ancienne campagne présentant deux parfums SOVAN"),
      clip("perfume-gold-studio", "زجاجة عطر SOVAN بإضاءة ذهبية على خلفية داكنة", "Gold-lit SOVAN perfume bottle on a dark set", "Flacon SOVAN éclairé en doré sur fond sombre"),
      clip("perfume-closeup-cap", "لقطة قريبة لرفع غطاء زجاجة عطر SOVAN", "Close-up of the cap being lifted from a SOVAN fragrance bottle", "Gros plan sur le retrait du bouchon d’un flacon SOVAN"),
      clip("perfume-window", "لقطات عطر بإضاءة نافذة ضمن إعلان عمودي", "Window-lit fragrance shots in a vertical ad", "Plans de parfum près d’une fenêtre dans une publicité verticale"),
    ],
  },
  {
    id: "perfume-ugc",
    category: text("إعلانات UGC للعطور", "UGC-style perfume ads", "Publicités de parfums façon UGC"),
    title: text("فيديوهات عطور بأسلوب صُنّاع المحتوى", "Perfume videos with a creator-led look", "Vidéos de parfums dans le style des créateurs"),
    description: text("نماذج مُنتجة بالذكاء الاصطناعي تُحاكي أسلوب التصوير المباشر بالموبايل. تعرض طريقة تقديم زجاجة العطر واستخدامها في مشاهد يومية، من ضوء الصباح في المنزل إلى التصوير على التراس. تصلح هذه الصيغة لفيديوهات ريلز وتيك توك وسناب.", "AI-produced samples draw on the look of creator videos shot on a phone. They show how fragrance can be presented and used in everyday settings, from morning light indoors to an outdoor terrace, in a format suited to Reels, TikTok and Snapchat.", "Ces vidéos produites par IA reprennent les codes des créateurs qui filment au téléphone. Elles mettent le parfum en scène au quotidien, de la lumière du matin à la terrasse, dans un format adapté à Reels, TikTok et Snapchat."),
    keywords: [
      text("تصميم إعلان UGC للعطور بالذكاء الاصطناعي", "AI UGC-style perfume ad production", "Création de publicité de parfum façon UGC par IA"),
      text("إنتاج فيديو استخدام عطر بأسلوب تصوير الموبايل", "Phone-style fragrance demonstration video", "Vidéo de démonstration de parfum façon smartphone"),
      text("فيديو ترويجي عمودي لمتجر عطور", "Vertical promotional video for a perfume store", "Vidéo promotionnelle verticale pour une parfumerie"),
    ],
    samples: [
      clip("ugc-perfume-roses", "لقطة تجربة عطر بجوار وعاء من بتلات الورد", "Fragrance demonstration beside a bowl of rose petals", "Démonstration de parfum près d’un bol de pétales de rose"),
      clip("ugc-perfume-terrace", "فيديو عطر على تراس بإضاءة نهارية", "Fragrance video on a terrace in daylight", "Vidéo de parfum sur une terrasse en plein jour"),
      clip("ugc-perfume-green", "استعراض زجاجة عطر أمام الكاميرا بإطلالة خضراء", "Perfume bottle presented to camera in a green outfit", "Flacon présenté face caméra dans une tenue verte"),
      clip("ugc-perfume-burgundy", "عرض زجاجة العطر وتجربتها في مشهد منزلي بإطلالة عنابية", "Perfume held and tried at home in a burgundy outfit", "Parfum présenté et essayé à la maison dans une tenue bordeaux"),
      clip("ugc-perfume-pink", "لقطة استخدام للعطر بإطلالة وردية في غرفة بإضاءة دافئة", "Fragrance application in a pink outfit in a warmly lit room", "Application de parfum dans une pièce éclairée de tons chauds, en tenue rose"),
      clip("ugc-perfume-mirror", "استعراض تفاصيل زجاجة العطر في مشهد داخلي بإطلالة وردية", "Perfume bottle details in an indoor scene with a pink outfit", "Détails du flacon dans une scène en intérieur avec une tenue rose"),
      clip("ugc-perfume-window", "لقطة عطر قريبة بجوار نافذة وإطلالة عنابية", "Fragrance close-up beside a window with a burgundy outfit", "Gros plan de parfum près d’une fenêtre, en tenue bordeaux"),
      clip("ugc-perfume-winter", "فيديو عمودي يقدم زجاجة عطر بإطلالة شتوية عنابية", "Vertical fragrance presentation in a burgundy winter look", "Vidéo verticale présentant le parfum dans une tenue d’hiver bordeaux"),
    ],
  },
  {
    id: "perfume-campaigns",
    category: text("حملات العطور", "Perfume campaigns", "Campagnes de parfums"),
    title: text("تصاميم حملات وعروض العطور", "Perfume offers and campaign creative", "Visuels de campagnes et offres de parfums"),
    description: text("تصاميم عمودية من حملات سابقة تضع زجاجة العطر في صندوق هدايا، أو في مشهد مستوحى من الزخارف الشرقية، أو على طاولة بإضاءة نهارية، مع مساحة واضحة لنص العرض.", "Vertical designs from past campaigns set the bottle in gift boxes, ornamented interiors and daylit displays, with space for offer messaging.", "Ces visuels verticaux de campagnes passées placent le flacon dans des coffrets cadeaux, des intérieurs ornés ou près d’une fenêtre, avec un espace dédié à l’offre."),
    keywords: [
      text("تصميم إعلان ستوري لمتجر عطور", "Perfume store story ads", "Publicités story pour parfumeries"),
      text("تصميم عروض عطور وهدايا", "Perfume and gift promotion design", "Visuels promotionnels pour parfums et cadeaux"),
      text("تصميم حملة موسمية لماركة عطور", "Seasonal fragrance campaigns", "Campagne saisonnière pour une marque de parfum"),
    ],
    samples: [
      shot("perfume-gift-23", "تصميم عرض عطر داخل صندوق هدية", "Fragrance offer design with a gift box", "Visuel d’offre avec un coffret de parfum"),
      shot("perfume-season-17", "تصميم عطر عمودي بخلفية شرقية دافئة", "Vertical perfume artwork in a warm ornamented interior", "Visuel vertical de parfum dans un intérieur orné et chaleureux"),
      shot("perfume-table-23", "زجاجة عطر على طاولة بإضاءة نهارية ضمن إعلان عمودي", "Perfume on a sunlit table in a vertical ad", "Flacon sur une table ensoleillée dans une publicité verticale"),
      ...[24, 25, 26, 27, 28, 29].map((n) => shot(`perfume-gift-${n}`, `تصميم بديل لعرض عطر في صندوق هدية، لقطة ${n}`, `Alternate fragrance gift-box design, frame ${n}`, `Variante de visuel de coffret de parfum, vue ${n}`)),
      ...[18, 19, 20, 21, 22].map((n) => shot(`perfume-season-${n}`, `تصميم حملة عطر بخلفية دافئة، لقطة ${n}`, `Warm-toned fragrance campaign design, frame ${n}`, `Visuel de campagne de parfum aux tons chauds, vue ${n}`)),
      ...[24, 25].map((n) => shot(`perfume-table-${n}`, `تصميم لعطر على طاولة مضاءة، لقطة ${n}`, `Fragrance display on a sunlit table, frame ${n}`, `Parfum présenté sur une table ensoleillée, vue ${n}`)),
      ...[23, 24, 25].map((n) => shot(`otor-${n}`, `تصميم إعلان عمودي للعطور، لقطة ${n}`, `Vertical fragrance ad design, frame ${n}`, `Publicité verticale de parfum, vue ${n}`)),
    ],
  },
  {
    id: "event-creative",
    category: text("محتوى الفعاليات", "Event creative", "Créations événementielles"),
    title: text("محتوى فعاليات وإعلانات متاجر SOVAN", "SOVAN event and pop-up materials", "Visuels des événements et boutiques éphémères SOVAN"),
    description: text("نماذج أرشيفية تشمل بوستر ومقاطع إعلان مشاركة SOVAN في The Arena بالرياض، ومقاطع منفصلة لإطلاق متجر مؤقت تجمع بين لقطات واجهة المتجر وتصميم إعلان بأسلوب صحيفة.", "Archived materials include a poster and clips announcing SOVAN’s participation at The Arena in Riyadh, plus separate pop-up films that pair storefront views with a newspaper-style launch ad.", "Les archives réunissent une affiche et des vidéos annonçant la participation de SOVAN à The Arena à Riyad, ainsi que des films distincts sur une boutique éphémère mêlant vues de la vitrine et annonce au format journal."),
    keywords: [
      text("تصميم إعلان مشاركة في معرض", "Exhibition participation poster design", "Création de visuel de participation à un salon"),
      text("تصميم بوستر فعاليات الأزياء", "Fashion event poster design", "Création d’affiche pour événement de mode"),
      text("فيديو ترويجي لمعرض أزياء", "Promotional video for fashion exhibitions", "Vidéo promotionnelle pour un salon de mode"),
    ],
    samples: [
      shot("sovan-event", "بوستر أرشيفي لإعلان مشاركة SOVAN في The Arena بالرياض", "Archived poster announcing SOVAN at The Arena in Riyadh", "Affiche d’archive annonçant SOVAN à The Arena à Riyad"),
      clip("sovan-invitation", "فيديو عمودي أرشيفي لإعلان فعالية SOVAN", "Archived vertical video for the SOVAN event announcement", "Vidéo verticale d’archive annonçant l’événement SOVAN"),
      clip("sovan-popup-newspaper", "إعلان أرشيفي لمتجر SOVAN مؤقت بتصميم صحيفة أمام واجهة المتجر", "Archived SOVAN pop-up ad with newspaper artwork in front of the storefront", "Publicité d’archive pour une boutique éphémère SOVAN avec un visuel façon journal devant la vitrine"),
      clip("sovan-popup-storefront", "لقطات أرشيفية لواجهة متجر مؤقت مع تصميم إعلان SOVAN", "Archived storefront views with SOVAN pop-up artwork", "Vues d’archive de la vitrine avec un visuel de boutique éphémère SOVAN"),
      clip("sovan-popup-editorial", "نسخة عمودية أرشيفية تجمع واجهة المتجر ومادة الإطلاق المطبوعة", "Archived vertical edit pairing storefront views with printed launch artwork", "Montage vertical d’archive associant la vitrine aux visuels imprimés du lancement"),
      clip("sovan-showroom", "مقطع لعرض الأزياء داخل مساحة SOVAN", "Fashion clip inside the SOVAN exhibition space", "Vidéo de mode dans l’espace d’exposition SOVAN"),
      clip("fashion-kafd", "فيديو أزياء بإطلالات متتابعة في مشهد خارجي", "Fashion film with successive looks in an outdoor setting", "Film de mode présentant plusieurs tenues en extérieur"),
    ],
  },
  {
    id: "digital-models",
    category: text("العارضات الرقميات", "Digital models", "Mannequins numériques"),
    title: text("تصميم عارضات رقميات بزوايا متعددة", "Digital model design across multiple angles", "Mannequins numériques sous plusieurs angles"),
    description: text("لوحات مرجعية تُظهر الوجه من الأمام والجانب وتضيف لقطة كاملة. تُستخدم لضبط الملامح والإضاءة بين صور الكتالوج ولقطات الحملة، ومراجعة التفاصيل قبل اعتماد الاتجاه البصري.", "Reference sheets pair front and profile portraits with a full-body view. They help keep facial features and lighting consistent across catalogs and campaign visuals.", "Des planches associent portraits de face et de profil à une vue en pied pour harmoniser les traits du visage et la lumière entre catalogue et campagne."),
    keywords: [
      text("تصميم عارضة أزياء افتراضية", "Virtual fashion model design", "Création de mannequin virtuel"),
      text("تصوير ملابس بعارضات ذكاء اصطناعي", "Clothing photography with AI models", "Photographie de vêtements avec mannequins IA"),
      text("تصميم شخصية رقمية للحملات", "Digital character design for campaigns", "Création de personnage numérique pour campagne"),
    ],
    samples: [
      shot("model-sheet-1", "لوحة عارضة رقمية بشعر مموج مع زوايا للوجه ولقطة كاملة", "Wavy-haired digital model reference sheet with face angles and full-body view", "Planche de mannequin numérique aux cheveux ondulés, portraits et vue en pied"),
      shot("model-sheet-2", "لوحة عارضة رقمية بشعر مجعد من زوايا مختلفة", "Curly-haired digital model reference sheet in multiple angles", "Planche de mannequin numérique aux cheveux bouclés sous plusieurs angles"),
      shot("model-sheet-3", "لوحة مرجعية لعارضة رقمية تضم صورًا أمامية وجانبية", "Digital model reference sheet with front and side portraits", "Planche de mannequin numérique comportant des portraits de face et de profil"),
      shot("model-close", "لقطة جانبية قريبة لتفاصيل الوجه والإضاءة", "Close profile showing facial detail and lighting", "Profil rapproché montrant le visage et l’éclairage"),
    ],
  },
];

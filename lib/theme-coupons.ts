/* ═══════════════════════════════════════════════════════════════════════════
   SALLA THEME COUPONS
   Fourteen paid themes from the Salla theme store, each with its own
   affiliate coupon and tracked link. Prices, ratings and demo stores were
   read from the public Salla marketplace API (api.salla.dev) on 14 December
   2026; the thumbnails in /public/themes/coupons are the store's own listing
   images, one per theme, named by the theme's id in that store.

   To refresh a price, edit `price` here and bump UPDATED. To retire a
   theme, set `active: false` rather than deleting it, so the page and the
   structured data drop it together.
═══════════════════════════════════════════════════════════════════════════ */

export const COUPON_DISCOUNT = 0.2;
export const COUPONS_UPDATED = "2026-12-14";

export type ThemeSector = "fashion" | "electronics" | "beauty" | "digital";

export interface ThemeCoupon {
  slug: string;
  name: string;
  /** Latin spelling, used in English copy and image alt text. */
  latin: string;
  /** Affiliate link (mtjr.at) that opens the theme page in Salla. */
  link: string;
  /** Empty when the discount rides on the link alone. */
  code: string;
  /** Current Salla store price in SAR, before the coupon. */
  price: number;
  /** Salla's list price before the store's own sale, in SAR. */
  listPrice: number;
  developer: string;
  sector: ThemeSector;
  rating: number;
  reviews: number;
  demo: string;
  width: number;
  height: number;
  active: boolean;
}

export const SECTORS: Record<ThemeSector, { ar: string; en: string; arFor: string; enFor: string }> = {
  fashion: { ar: "أزياء", en: "Fashion", arFor: "متاجر الأزياء والعبايات والملابس", enFor: "fashion, abaya and clothing stores" },
  electronics: { ar: "إلكترونيات", en: "Electronics", arFor: "متاجر الإلكترونيات والجوالات والإكسسوارات", enFor: "electronics, phone and accessory stores" },
  beauty: { ar: "تجميل وعناية", en: "Beauty & care", arFor: "متاجر العطور ومستحضرات التجميل والعناية", enFor: "perfume, cosmetics and skincare stores" },
  digital: { ar: "منتجات رقمية", en: "Digital products", arFor: "متاجر المنتجات الرقمية والبطاقات والاشتراكات", enFor: "digital product, gift card and subscription stores" },
};

export const THEME_COUPONS: ThemeCoupon[] = [
  { slug: "rabeh", name: "رابح", latin: "Rabeh", link: "https://mtjr.at/6af4d5fc54ai4y", code: "F-KKNCGWAK", price: 287.5, listPrice: 1608.85, developer: "ESLAM FARAG", sector: "electronics", rating: 5, reviews: 58, demo: "https://demostore.salla.sa/intend/1764966468", width: 960, height: 672, active: true },
  { slug: "qafila", name: "قافلة", latin: "Qafila", link: "https://mtjr.at/6b15bd5c3wi842", code: "F-NS4KYP3D", price: 458.85, listPrice: 1150, developer: "Abdullah Al Katheri", sector: "fashion", rating: 5, reviews: 2, demo: "https://demostore.salla.sa/intend/611868670", width: 800, height: 600, active: true },
  { slug: "yafa", name: "يافا", latin: "Yafa", link: "https://mtjr.at/6af4d5bftd8vl9", code: "F-KID2O7HX", price: 458.85, listPrice: 688.85, developer: "BAYO LTD", sector: "electronics", rating: 4.2, reviews: 152, demo: "https://demostore.salla.sa/intend/354131965", width: 960, height: 720, active: true },
  { slug: "aali", name: "عالي", latin: "Aali", link: "https://mtjr.at/6b15bd73c78jpl", code: "F-A63WZ3SK", price: 398.99, listPrice: 1150, developer: "مؤسسة عادل الجهمي لتقنية المعلومات", sector: "digital", rating: 5, reviews: 1578, demo: "https://demostore.salla.sa/intend/1820544654", width: 960, height: 540, active: true },
  { slug: "mohra", name: "مهرة", latin: "Mohra", link: "https://mtjr.at/6b15bd04jutcbk", code: "F-AKBWN3GN", price: 343.85, listPrice: 1148.85, developer: "عبدالله عبدالسلام", sector: "beauty", rating: 5, reviews: 7, demo: "https://demostore.salla.sa/intend/968306559", width: 960, height: 720, active: true },
  { slug: "mazaya", name: "مزايا", latin: "Mazaya", link: "https://mtjr.at/6b15bd0acn4h4r", code: "F-MCXJHDYE", price: 343.85, listPrice: 458.85, developer: "عبدالله عبدالسلام", sector: "fashion", rating: 5, reviews: 10, demo: "https://demostore.salla.sa/intend/733574013", width: 960, height: 720, active: true },
  { slug: "tamara", name: "تمارا", latin: "Tamara", link: "https://mtjr.at/6af4d548svcr1c", code: "F-LUKHNXTM", price: 343.85, listPrice: 1123.55, developer: "عبدالله عبدالسلام", sector: "fashion", rating: 5, reviews: 11, demo: "https://demostore.salla.sa/intend/1574574069", width: 960, height: 720, active: true },
  { slug: "malak", name: "ملاك", latin: "Malak", link: "https://mtjr.at/6af4d53942fbx1", code: "F-RRYHTXRF", price: 345, listPrice: 862.5, developer: "أفتر أدز", sector: "electronics", rating: 4.9, reviews: 1048, demo: "https://demostore.salla.sa/intend/1622417040", width: 960, height: 539, active: true },
  { slug: "najm", name: "نجم", latin: "Najm", link: "https://mtjr.at/6b15bc86vcwfly", code: "F-HBULKEEM", price: 517.5, listPrice: 1150, developer: "مؤسسة عادل الجهمي لتقنية المعلومات", sector: "beauty", rating: 5, reviews: 29, demo: "https://demostore.salla.sa/intend/1368204236", width: 960, height: 720, active: true },
  { slug: "faeq", name: "فائق", latin: "Faeq", link: "https://mtjr.at/6af4d4fbs7kdgs", code: "F-OMQYFSDY", price: 345, listPrice: 345, developer: "Madar Technical Solutions FZC", sector: "electronics", rating: 0, reviews: 0, demo: "https://demostore.salla.sa/intend/1637672648", width: 960, height: 720, active: true },
  { slug: "art", name: "آرت", latin: "Art", link: "https://mtjr.at/6af4d4ef4j07wg", code: "F-J0WWIOIB", price: 299, listPrice: 1840, developer: "كرافو لتقنية المعلومات", sector: "fashion", rating: 4.5, reviews: 68, demo: "https://demostore.salla.sa/intend/1598627722", width: 960, height: 540, active: true },
  { slug: "shohra", name: "شهرة", latin: "Shohra", link: "https://mtjr.at/6af4d4d47stw6y", code: "F-HVLC0G70", price: 343.85, listPrice: 458.85, developer: "عبدالله عبدالسلام", sector: "fashion", rating: 5, reviews: 16, demo: "https://demostore.salla.sa/intend/2135416433", width: 960, height: 720, active: true },
  { slug: "saji", name: "ساجي", latin: "Saji", link: "https://mtjr.at/6b15bb58lu1j0e", code: "F-WATV59PN", price: 399.05, listPrice: 1035, developer: "Ahmed Abdel Hamid", sector: "fashion", rating: 5, reviews: 200, demo: "https://demostore.salla.sa/intend/1967897340", width: 960, height: 540, active: true },
  { slug: "selia", name: "سيليا", latin: "Selia", link: "https://mtjr.at/6b0aef25azoo2r", code: "F-71HPFKQG", price: 399.05, listPrice: 770.5, developer: "Selia Tech", sector: "fashion", rating: 5, reviews: 1400, demo: "https://demostore.salla.sa/intend/1886435134", width: 960, height: 480, active: true },
];

export const ACTIVE_COUPONS = THEME_COUPONS.filter((t) => t.active);

/* Pinned to the top of the page, in this order. */
export const FEATURED_SLUGS = ["selia", "malak", "aali", "saji"] as const;
export const FEATURED_COUPONS = FEATURED_SLUGS.map((s) => ACTIVE_COUPONS.find((t) => t.slug === s)!).filter(Boolean);
export const DETAILED_COUPONS = ACTIVE_COUPONS.filter((t) => !(FEATURED_SLUGS as readonly string[]).includes(t.slug));

/* The rest of the affiliate catalogue: name, link and coupon only (no
   verified price, rating or screenshot yet). Shown as a searchable list. */
export interface ThemeCouponLite {
  id: string;
  name: string;
  /** Empty when the discount rides on the link alone. */
  code: string;
  link: string;
  /** The theme's own listing image from the Salla theme store, when we could
      match the theme there. Absent means the tile shows a branded placeholder. */
  image?: string;
  /** The theme's page in the Salla theme store, where the image comes from. */
  page?: string;
}

export const MORE_COUPONS: ThemeCouponLite[] = [
  { id: "6b15c204nyrxcj", name: "عِنان", code: "F-BZUF9UVK", link: "https://mtjr.at/6b15c204nyrxcj", image: "/themes/coupons/1825202310.webp", page: "https://salla.com/themes/1825202310" },
  { id: "6b15c1fe2tmhte", name: "فريشمارت", code: "F-BUUTRVLS", link: "https://mtjr.at/6b15c1fe2tmhte", image: "/themes/coupons/397069316.webp", page: "https://salla.com/themes/397069316" },
  { id: "6b15c1f50sqa8c", name: "زيروكس", code: "F-BJGBNRF0", link: "https://mtjr.at/6b15c1f50sqa8c", image: "/themes/coupons/1167647193.webp", page: "https://salla.com/themes/1167647193" },
  { id: "6b15c1f4j4hjaz", name: "ازال", code: "F-IK3LRMHN", link: "https://mtjr.at/6b15c1f4j4hjaz", image: "/themes/coupons/1277951693.webp", page: "https://salla.com/themes/1277951693" },
  { id: "6b15c1f1aenddf", name: "chic", code: "", link: "https://mtjr.at/6b15c1f1aenddf" },
  { id: "6b15c1d3uy7tx0", name: "ماكس", code: "F-IY8KGAHU", link: "https://mtjr.at/6b15c1d3uy7tx0" },
  { id: "6b15c1cd25r4wy", name: "بروتال", code: "", link: "https://mtjr.at/6b15c1cd25r4wy", image: "/themes/coupons/1057953436.webp", page: "https://salla.com/themes/1057953436" },
  { id: "6b15c1c6c7pni3", name: "جاليري", code: "F-VKT5E2XO", link: "https://mtjr.at/6b15c1c6c7pni3", image: "/themes/coupons/1924575347.webp", page: "https://salla.com/themes/1924575347" },
  { id: "6b15c1c0zldb7m", name: "أنجز", code: "F-JCBQBMSX", link: "https://mtjr.at/6b15c1c0zldb7m", image: "/themes/coupons/794100045.webp", page: "https://salla.com/themes/794100045" },
  { id: "6b15c1add11mz2", name: "سمارت", code: "F-P44TZINM", link: "https://mtjr.at/6b15c1add11mz2", image: "/themes/coupons/622265059.webp", page: "https://salla.com/themes/622265059" },
  { id: "6b15c1a76rock1", name: "مرح", code: "F-ZL7A02IA", link: "https://mtjr.at/6b15c1a76rock1", image: "/themes/coupons/24019615.webp", page: "https://salla.com/themes/24019615" },
  { id: "6b15c1a1xm256q", name: "بلاك", code: "F-JAUCME9C", link: "https://mtjr.at/6b15c1a1xm256q", image: "/themes/coupons/939826692.webp", page: "https://salla.com/themes/939826692" },
  { id: "6b15c19bctg2h3", name: "ليجو", code: "F-UIB3AEE2", link: "https://mtjr.at/6b15c19bctg2h3", image: "/themes/coupons/959849717.webp", page: "https://salla.com/themes/959849717" },
  { id: "6b15c197hn4txx", name: "نوريا", code: "F-0FOWJAMF", link: "https://mtjr.at/6b15c197hn4txx" },
  { id: "6b15c18euxbash", name: "روعة", code: "F-U4FZVF2X", link: "https://mtjr.at/6b15c18euxbash", image: "/themes/coupons/369981367.webp", page: "https://salla.com/themes/369981367" },
  { id: "6b15c18bpl4u49", name: "رناواي", code: "F-ZCQM0QZE", link: "https://mtjr.at/6b15c18bpl4u49", image: "/themes/coupons/1448593138.webp", page: "https://salla.com/themes/1448593138" },
  { id: "6b15c17292p3vl", name: "فكرة", code: "F-KJGB5WXC", link: "https://mtjr.at/6b15c17292p3vl", image: "/themes/coupons/1710906910.webp", page: "https://salla.com/themes/1710906910" },
  { id: "6b15c16cpjxnyi", name: "كونسبت", code: "F-GRGPW0P4", link: "https://mtjr.at/6b15c16cpjxnyi", image: "/themes/coupons/1795084159.webp", page: "https://salla.com/themes/1795084159" },
  { id: "6b15c1633ossff", name: "تفاحة", code: "F-OVPAENF6", link: "https://mtjr.at/6b15c1633ossff", image: "/themes/coupons/952467661.webp", page: "https://salla.com/themes/952467661" },
  { id: "6b15c15fpldk7u", name: "أروماتك", code: "F-H74EOVV6", link: "https://mtjr.at/6b15c15fpldk7u", image: "/themes/coupons/1777895842.webp", page: "https://salla.com/themes/1777895842" },
  { id: "6b15c15crpk7mq", name: "تسوق", code: "F-YPSACSXS", link: "https://mtjr.at/6b15c15crpk7mq", image: "/themes/coupons/842694915.webp", page: "https://salla.com/themes/842694915" },
  { id: "6b15c159r2ptk9", name: "بن", code: "F-SH2PS5SX", link: "https://mtjr.at/6b15c159r2ptk9" },
  { id: "6b15c1534m3fm4", name: "ثمن", code: "", link: "https://mtjr.at/6b15c1534m3fm4", image: "/themes/coupons/1248306400.webp", page: "https://salla.com/themes/1248306400" },
  { id: "6b15c149f826ti", name: "إلكترون", code: "F-7PYIMJIZ", link: "https://mtjr.at/6b15c149f826ti", image: "/themes/coupons/1259694136.webp", page: "https://salla.com/themes/1259694136" },
  { id: "6b15c130gi7hya", name: "قصص", code: "F-HHWQ5WEZ", link: "https://mtjr.at/6b15c130gi7hya", image: "/themes/coupons/471614860.webp", page: "https://salla.com/themes/471614860" },
  { id: "6b15c1188pcupk", name: "جميل", code: "", link: "https://mtjr.at/6b15c1188pcupk", image: "/themes/coupons/1369573297.webp", page: "https://salla.com/themes/1369573297" },
  { id: "6b15c115xzg9ak", name: "خيال", code: "F-RFKA1XB5", link: "https://mtjr.at/6b15c115xzg9ak", image: "/themes/coupons/2106001860.webp", page: "https://salla.com/themes/2106001860" },
  { id: "6b15c111148isx", name: "لوفيزا", code: "F-I3YWBK9A", link: "https://mtjr.at/6b15c111148isx", image: "/themes/coupons/468249652.webp", page: "https://salla.com/themes/468249652" },
  { id: "6b15c0f6913man", name: "عناية", code: "F-BMHZFBWN", link: "https://mtjr.at/6b15c0f6913man", image: "/themes/coupons/1906295848.webp", page: "https://salla.com/themes/1906295848" },
  { id: "6b15c0ea5qdqc6", name: "زينك", code: "F-LAV6OERG", link: "https://mtjr.at/6b15c0ea5qdqc6", image: "/themes/coupons/529688432.webp", page: "https://salla.com/themes/529688432" },
  { id: "6b15c0earfefd8", name: "ماتشا", code: "F-RB0KE9AU", link: "https://mtjr.at/6b15c0earfefd8", image: "/themes/coupons/36774673.webp", page: "https://salla.com/themes/36774673" },
  { id: "6b15c0e6j1jhsj", name: "شوبنج", code: "F-GQHONIQF", link: "https://mtjr.at/6b15c0e6j1jhsj", image: "/themes/coupons/1438308585.webp", page: "https://salla.com/themes/1438308585" },
  { id: "6b15c0e30hm7eo", name: "بهيج", code: "F-RDUXRPFO", link: "https://mtjr.at/6b15c0e30hm7eo", image: "/themes/coupons/202083242.webp", page: "https://salla.com/themes/202083242" },
  { id: "6b15c0e324egxl", name: "ماكـس", code: "F-U8DZSAQX", link: "https://mtjr.at/6b15c0e324egxl" },
  { id: "6b15c0e0r267dg", name: "محصول", code: "", link: "https://mtjr.at/6b15c0e0r267dg", image: "/themes/coupons/1076597327.webp", page: "https://salla.com/themes/1076597327" },
  { id: "6b15c0d9q1osvy", name: "تابي", code: "F-WKWQFKBF", link: "https://mtjr.at/6b15c0d9q1osvy", image: "/themes/coupons/1412444137.webp", page: "https://salla.com/themes/1412444137" },
  { id: "6b15c0d0cl66fx", name: "ريس", code: "F-HFISTYPY", link: "https://mtjr.at/6b15c0d0cl66fx", image: "/themes/coupons/1768635143.webp", page: "https://salla.com/themes/1768635143" },
  { id: "6b15c0b8eedcrg", name: "سهم", code: "F-RRYUCTLZ", link: "https://mtjr.at/6b15c0b8eedcrg", image: "/themes/coupons/1716187027.webp", page: "https://salla.com/themes/1716187027" },
  { id: "6b15c0a84fdbh7", name: "زاهر", code: "F-GGB9VYC9", link: "https://mtjr.at/6b15c0a84fdbh7", image: "/themes/coupons/1657687136.webp", page: "https://salla.com/themes/1657687136" },
  { id: "6b15c09cvuty51", name: "رؤية", code: "F-EIFRKOEW", link: "https://mtjr.at/6b15c09cvuty51", image: "/themes/coupons/361577722.webp", page: "https://salla.com/themes/361577722" },
  { id: "6b15c093pgml6l", name: "مبدع", code: "F-SZNYXXTC", link: "https://mtjr.at/6b15c093pgml6l", image: "/themes/coupons/2138435713.webp", page: "https://salla.com/themes/2138435713" },
  { id: "6b15c0892k0oo4", name: "نقطة", code: "F-IC78FU1Z", link: "https://mtjr.at/6b15c0892k0oo4", image: "/themes/coupons/400813388.webp", page: "https://salla.com/themes/400813388" },
  { id: "6b15c07ds0iyi8", name: "سكري", code: "F-WVGE7MCP", link: "https://mtjr.at/6b15c07ds0iyi8" },
  { id: "6b15c061iemkna", name: "أزياء", code: "F-DXC2WGFE", link: "https://mtjr.at/6b15c061iemkna", image: "/themes/coupons/643192070.webp", page: "https://salla.com/themes/643192070" },
  { id: "6b15c0559vi5ms", name: "ابداع", code: "F-NDYCPQ2A", link: "https://mtjr.at/6b15c0559vi5ms", image: "/themes/coupons/924425499.webp", page: "https://salla.com/themes/924425499" },
  { id: "6b15c0544v5w2x", name: "بليند", code: "F-BHIVJ6TK", link: "https://mtjr.at/6b15c0544v5w2x" },
  { id: "6b15bff1cm4km8", name: "خطوه", code: "F-XFMP8OZF", link: "https://mtjr.at/6b15bff1cm4km8", image: "/themes/coupons/1838332838.webp", page: "https://salla.com/themes/1838332838" },
  { id: "6b15bff0he0b9h", name: "أثر", code: "F-HJNKHX6E", link: "https://mtjr.at/6b15bff0he0b9h", image: "/themes/coupons/2142020128.webp", page: "https://salla.com/themes/2142020128" },
  { id: "6b15bfe4jyeqvw", name: "جوتراد", code: "F-1F6HL7BH", link: "https://mtjr.at/6b15bfe4jyeqvw", image: "/themes/coupons/711242178.webp", page: "https://salla.com/themes/711242178" },
  { id: "6b15bfe47k2jiy", name: "رواسي", code: "F-R6Z7YAQZ", link: "https://mtjr.at/6b15bfe47k2jiy", image: "/themes/coupons/1439851883.webp", page: "https://salla.com/themes/1439851883" },
  { id: "6b15bfa7f0ljr8", name: "متجر", code: "F-0SZRMESX", link: "https://mtjr.at/6b15bfa7f0ljr8", image: "/themes/coupons/1948506485.webp", page: "https://salla.com/themes/1948506485" },
  { id: "6b15bfa19kbv66", name: "ستوريا", code: "F-Y90OMP8X", link: "https://mtjr.at/6b15bfa19kbv66", image: "/themes/coupons/341473709.webp", page: "https://salla.com/themes/341473709" },
  { id: "6b15bf9eylp0dm", name: "جلامور", code: "F-IRM7I8GU", link: "https://mtjr.at/6b15bf9eylp0dm", image: "/themes/coupons/137195413.webp", page: "https://salla.com/themes/137195413" },
  { id: "6b15bf61tfe1en", name: "مسالم", code: "F-RUR6317Y", link: "https://mtjr.at/6b15bf61tfe1en", image: "/themes/coupons/1676649302.webp", page: "https://salla.com/themes/1676649302" },
  { id: "6b15bf39wzsw9w", name: "برايم", code: "F-0YUI9VCQ", link: "https://mtjr.at/6b15bf39wzsw9w", image: "/themes/coupons/1693337710.webp", page: "https://salla.com/themes/1693337710" },
  { id: "6b15bf33tvinwf", name: "جرانيت", code: "F-J4BZVB62", link: "https://mtjr.at/6b15bf33tvinwf", image: "/themes/coupons/232849167.webp", page: "https://salla.com/themes/232849167" },
  { id: "6b15bf23ke7hql", name: "كسرة", code: "F-4VAFC7K0", link: "https://mtjr.at/6b15bf23ke7hql", image: "/themes/coupons/1393479380.webp", page: "https://salla.com/themes/1393479380" },
  { id: "6b15bf05k1e6bt", name: "هدية", code: "F-BSN7B8PN", link: "https://mtjr.at/6b15bf05k1e6bt", image: "/themes/coupons/2056522318.webp", page: "https://salla.com/themes/2056522318" },
  { id: "6b15becaknlr5k", name: "غنا", code: "F-BMIORDQZ", link: "https://mtjr.at/6b15becaknlr5k", image: "/themes/coupons/959367057.webp", page: "https://salla.com/themes/959367057" },
  { id: "6b15bec2ayqsdo", name: "كيان", code: "F-CG7OFDFW", link: "https://mtjr.at/6b15bec2ayqsdo", image: "/themes/coupons/71816946.webp", page: "https://salla.com/themes/71816946" },
  { id: "6b15be71p1li7h", name: "شهد", code: "F-FOL1RP5C", link: "https://mtjr.at/6b15be71p1li7h", image: "/themes/coupons/1797146889.webp", page: "https://salla.com/themes/1797146889" },
  { id: "6b15bdcbkyiwdm", name: "نوتة", code: "F-92RWMFYO", link: "https://mtjr.at/6b15bdcbkyiwdm", image: "/themes/coupons/334439216.webp", page: "https://salla.com/themes/334439216" },
  { id: "6b15bdc7uon1sj", name: "كوتش", code: "F-SYZYVBDU", link: "https://mtjr.at/6b15bdc7uon1sj", image: "/themes/coupons/426046779.webp", page: "https://salla.com/themes/426046779" },
  { id: "6b15bd9fvkm16j", name: "زينة", code: "F-LL9FZSML", link: "https://mtjr.at/6b15bd9fvkm16j", image: "/themes/coupons/534943613.webp", page: "https://salla.com/themes/534943613" },
  { id: "6b15bd95ocokf3", name: "ميتا", code: "F-ROZTWHGT", link: "https://mtjr.at/6b15bd95ocokf3", image: "/themes/coupons/1756128301.webp", page: "https://salla.com/themes/1756128301" },
  { id: "6b15bd83by0qvx", name: "البركة", code: "F-WJH8XPGA", link: "https://mtjr.at/6b15bd83by0qvx", image: "/themes/coupons/1247918317.webp", page: "https://salla.com/themes/1247918317" },
  { id: "6b15bd80p3mmx1", name: "لاميرا", code: "F-ZGBVXY5O", link: "https://mtjr.at/6b15bd80p3mmx1", image: "/themes/coupons/1241146825.webp", page: "https://salla.com/themes/1241146825" },
  { id: "6b15bd7cdlodtz", name: "ارتقاء", code: "F-ZBJK2VDU", link: "https://mtjr.at/6b15bd7cdlodtz" },
  { id: "6b15bd79jeez58", name: "برو", code: "F-8NTEHCAE", link: "https://mtjr.at/6b15bd79jeez58", image: "/themes/coupons/713953827.webp", page: "https://salla.com/themes/713953827" },
  { id: "6b15bd73icvj70", name: "مواسم", code: "", link: "https://mtjr.at/6b15bd73icvj70", image: "/themes/coupons/1657417794.webp", page: "https://salla.com/themes/1657417794" },
  { id: "6b15bd6fnp6t3w", name: "اكسترا", code: "F-AENUGMYX", link: "https://mtjr.at/6b15bd6fnp6t3w", image: "/themes/coupons/218597294.webp", page: "https://salla.com/themes/218597294" },
  { id: "6b15bd6fyk01h3", name: "بوتيك", code: "F-KVA0GMB7", link: "https://mtjr.at/6b15bd6fyk01h3" },
  { id: "6b15bd66ywco10", name: "كانفاس", code: "F-GYO1CYWU", link: "https://mtjr.at/6b15bd66ywco10", image: "/themes/coupons/86397808.webp", page: "https://salla.com/themes/86397808" },
  { id: "6b15bd5ci9ux8h", name: "تميز", code: "F-0CL6DKSU", link: "https://mtjr.at/6b15bd5ci9ux8h", image: "/themes/coupons/1783846755.webp", page: "https://salla.com/themes/1783846755" },
  { id: "6b15bd5chfqgoc", name: "سمو", code: "F-8JO8L7L3", link: "https://mtjr.at/6b15bd5chfqgoc", image: "/themes/coupons/796092836.webp", page: "https://salla.com/themes/796092836" },
  { id: "6b15bd4ful5tbo", name: "بريستيج", code: "F-L75FJJNU", link: "https://mtjr.at/6b15bd4ful5tbo", image: "/themes/coupons/491378254.webp", page: "https://salla.com/themes/491378254" },
  { id: "6b15bd3dga8z03", name: "جوهرة", code: "F-YGBDOMOL", link: "https://mtjr.at/6b15bd3dga8z03", image: "/themes/coupons/312769175.webp", page: "https://salla.com/themes/312769175" },
  { id: "6b15bd393ip0n8", name: "قمر", code: "F-346E4SGB", link: "https://mtjr.at/6b15bd393ip0n8", image: "/themes/coupons/1784367541.webp", page: "https://salla.com/themes/1784367541" },
  { id: "6b15bd39fjmbo3", name: "فاشون", code: "F-A2UYYKSG", link: "https://mtjr.at/6b15bd39fjmbo3", image: "/themes/coupons/362055121.webp", page: "https://salla.com/themes/362055121" },
  { id: "6b15bd36soq30s", name: "لمسة", code: "F-82OIBCXJ", link: "https://mtjr.at/6b15bd36soq30s", image: "/themes/coupons/2110799310.webp", page: "https://salla.com/themes/2110799310" },
  { id: "6b15bd27k6gxcj", name: "سارد", code: "F-KU4WRGQG", link: "https://mtjr.at/6b15bd27k6gxcj", image: "/themes/coupons/1054501554.webp", page: "https://salla.com/themes/1054501554" },
  { id: "6b15bd23g6w6ug", name: "سمة", code: "F-VKHCQW61", link: "https://mtjr.at/6b15bd23g6w6ug", image: "/themes/coupons/1146562717.webp", page: "https://salla.com/themes/1146562717" },
  { id: "6b15bd17gw6spk", name: "ليما", code: "F-YBPU64MR", link: "https://mtjr.at/6b15bd17gw6spk" },
  { id: "6b15bd0e4sgjib", name: "فيو", code: "F-EFL5MCR3", link: "https://mtjr.at/6b15bd0e4sgjib", image: "/themes/coupons/2140366990.webp", page: "https://salla.com/themes/2140366990" },
  { id: "6b15bce62gwfy2", name: "سيري", code: "F-4ASNJGOL", link: "https://mtjr.at/6b15bce62gwfy2", image: "/themes/coupons/1121878777.webp", page: "https://salla.com/themes/1121878777" },
  { id: "6b15bccac7oqmm", name: "بلور", code: "F-JVJSBLRA", link: "https://mtjr.at/6b15bccac7oqmm", image: "/themes/coupons/1248491026.webp", page: "https://salla.com/themes/1248491026" },
  { id: "6b15bcb5ylqqmm", name: "فخامة", code: "F-BHEC6HGM", link: "https://mtjr.at/6b15bcb5ylqqmm", image: "/themes/coupons/1556551807.webp", page: "https://salla.com/themes/1556551807" },
  { id: "6b15bc9fm0nm84", name: "شمس", code: "F-3G8EJFCW", link: "https://mtjr.at/6b15bc9fm0nm84", image: "/themes/coupons/454420300.webp", page: "https://salla.com/themes/454420300" },
  { id: "6b15bc99torbg2", name: "بيكسل", code: "F-ON06BJAX", link: "https://mtjr.at/6b15bc99torbg2", image: "/themes/coupons/1611479049.webp", page: "https://salla.com/themes/1611479049" },
  { id: "6b15bc8abi9l9r", name: "فلوريزا", code: "", link: "https://mtjr.at/6b15bc8abi9l9r", image: "/themes/coupons/1776892441.webp", page: "https://salla.com/themes/1776892441" },
  { id: "6b15bc89ndt1d2", name: "ريأكت", code: "", link: "https://mtjr.at/6b15bc89ndt1d2", image: "/themes/coupons/598004948.webp", page: "https://salla.com/themes/598004948" },
  { id: "6b15bc5eq2pwii", name: "زاد", code: "F-JWUUWZW9", link: "https://mtjr.at/6b15bc5eq2pwii", image: "/themes/coupons/2033592170.webp", page: "https://salla.com/themes/2033592170" },
  { id: "6b15bc131o7t03", name: "بلّورا", code: "", link: "https://mtjr.at/6b15bc131o7t03", image: "/themes/coupons/1598891211.webp", page: "https://salla.com/themes/1598891211" },
  { id: "6b15bc09s4wk7r", name: "بوم", code: "F-JJMKNZ9U", link: "https://mtjr.at/6b15bc09s4wk7r", image: "/themes/coupons/1776025336.webp", page: "https://salla.com/themes/1776025336" },
  { id: "6b15bc062l7j1f", name: "سكر", code: "F-233VJRIN", link: "https://mtjr.at/6b15bc062l7j1f", image: "/themes/coupons/684445625.webp", page: "https://salla.com/themes/684445625" },
  { id: "6b15bc03xlzn22", name: "جوري", code: "F-SADCXJNH", link: "https://mtjr.at/6b15bc03xlzn22", image: "/themes/coupons/1891459649.webp", page: "https://salla.com/themes/1891459649" },
  { id: "6b15bc005feku8", name: "وهج", code: "F-FKFCN7Q0", link: "https://mtjr.at/6b15bc005feku8", image: "/themes/coupons/1138588187.webp", page: "https://salla.com/themes/1138588187" },
  { id: "6b15bbfc6cgd28", name: "تَميّم", code: "F-DCRM6IQ7", link: "https://mtjr.at/6b15bbfc6cgd28", image: "/themes/coupons/132854727.webp", page: "https://salla.com/themes/132854727" },
  { id: "6b15bbf9ftfyqr", name: "رونق", code: "F-OEPQDGTU", link: "https://mtjr.at/6b15bbf9ftfyqr", image: "/themes/coupons/1262492737.webp", page: "https://salla.com/themes/1262492737" },
  { id: "6b15bbf98b2j3m", name: "ألوان", code: "F-GTVQGBHJ", link: "https://mtjr.at/6b15bbf98b2j3m", image: "/themes/coupons/1360460532.webp", page: "https://salla.com/themes/1360460532" },
  { id: "6b15bbedb2wg39", name: "سريع", code: "F-HDSC4UHH", link: "https://mtjr.at/6b15bbedb2wg39", image: "/themes/coupons/1477558347.webp", page: "https://salla.com/themes/1477558347" },
  { id: "6b15bbe9r9h4p1", name: "رحلة", code: "F-KA2DRTMX", link: "https://mtjr.at/6b15bbe9r9h4p1", image: "/themes/coupons/876029476.webp", page: "https://salla.com/themes/876029476" },
  { id: "6b15bbe3faj9y7", name: "زاد", code: "F-HBC6B1S3", link: "https://mtjr.at/6b15bbe3faj9y7" },
  { id: "6b15bbd1v8ccuu", name: "+بلس", code: "F-QGZR6AVA", link: "https://mtjr.at/6b15bbd1v8ccuu", image: "/themes/coupons/425913980.webp", page: "https://salla.com/themes/425913980" },
  { id: "6b15baa8viv645", name: "عبايات", code: "F-DYDUEOZB", link: "https://mtjr.at/6b15baa8viv645", image: "/themes/coupons/143522010.webp", page: "https://salla.com/themes/143522010" },
];

export const TOTAL_COUPONS = ACTIVE_COUPONS.length + MORE_COUPONS.length;

export const afterCoupon = (price: number) => Math.round(price * (1 - COUPON_DISCOUNT) * 100) / 100;

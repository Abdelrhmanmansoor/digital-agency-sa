import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/lib/store-data";
import { readServices } from "@/lib/services-store";
import { readPosts } from "@/lib/blog-store";
import { MARKETS } from "@/lib/markets";
import { CITY_LANDINGS, PRACTICE_LANDINGS } from "@/lib/legal-landing";
import { SITE_URL, LOCALES, hreflangMap } from "@/lib/site";


/* One entry per indexable route. `/tools` is intentionally absent: it only
   redirects. `/sidra-theme`, `/policy` and the blog articles used to be
   missing entirely. */
const ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/store", priority: 0.9, changeFrequency: "weekly" },
  { path: "/solutions/legal", priority: 0.9, changeFrequency: "monthly" },
  { path: "/sidra-theme", priority: 0.9, changeFrequency: "monthly" },
  { path: "/salla-theme-coupons", priority: 0.9, changeFrequency: "weekly" },
  { path: "/product-import", priority: 0.9, changeFrequency: "weekly" },
  { path: "/blog", priority: 0.8, changeFrequency: "weekly" },
  ...PRACTICE_LANDINGS.map((p) => ({ path: `/solutions/legal/practice/${p.slug}`, priority: 0.85, changeFrequency: "monthly" as const })),
  ...CITY_LANDINGS.map((c) => ({ path: `/solutions/legal/city/${c.slug}`, priority: 0.85, changeFrequency: "monthly" as const })),
  ...MARKETS.map((m) => ({ path: `/markets/${m.slug}`, priority: 0.9, changeFrequency: "monthly" as const })),
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/services", priority: 0.9, changeFrequency: "weekly" },
  { path: "/salla-store-cost", priority: 0.85, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/ai-media", priority: 0.85, changeFrequency: "monthly" },
  { path: "/courses/salla-store-designer", priority: 0.85, changeFrequency: "monthly" },
];

/* Same hreflang map the pages emit in <head>. The sitemap used to declare
   "ar" while every page declared "ar-SA", and Google treats a mismatch
   between the two sources as conflicting annotations. */
function alternates(path: string) {
  return { languages: hreflangMap(path) };
}

/* خريطة الموقع من المخزن: لكل طلب، حتى لا تُعلن صفحة أُخفيت أو تنسى صفحة أُضيفت. */
/* خريطة الموقع والـ feed: كاش حافة يُبطل عند أي حفظ. */
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  /* الخدمات كما هي في المخزن: المخفي لا يُفهرس، والجديد يُفهرس. */
  const services = await readServices();
  /* المدونة كما في المخزن: المخفي لا يُفهرس. */
  const posts = await readPosts();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const route of ROUTES) {
      entries.push({
        url: `${SITE_URL}/${locale}${route.path}`,
        lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: alternates(route.path),
      });
    }

    for (const product of PRODUCTS) {
      const path = `/store/${product.slug}`;
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.8,
        alternates: alternates(path),
      });
    }

    /* The service catalogue: one page per service, priced only by quote. */
    for (const service of services) {
      const path = `/services/${service.slug}`;
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: alternates(path),
      });
    }

    for (const article of posts) {
      const path = `/blog/${article.id}`;
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: new Date(article.date),
        changeFrequency: "yearly",
        priority: 0.6,
        alternates: alternates(path),
      });
    }
  }

  /* Written in Arabic only: the other locales are canonical to this address. */
  entries.push({ url: `${SITE_URL}/ar/wakalati-theme`, lastModified, changeFrequency: "weekly", priority: 0.9 });

  return entries;
}

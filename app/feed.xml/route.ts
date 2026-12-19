import { readPosts } from "@/lib/blog-store";
import { SITE_URL } from "@/lib/site";

/* An RSS feed for the journal. Fifty articles with no feed means no reader,
   no aggregator and no newsletter tool can follow the site, and every
   subscriber has to be re-checked by hand.

   The feed carries the Arabic edition — the site's x-default locale — with
   each item linking to its own article page. */
/* خريطة الموقع والـ feed: كاش حافة يُبطل عند أي حفظ. */
export const revalidate = 300;

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export async function GET() {
  const posts = await readPosts();
  const items = posts.map((a) => {
    const url = `${SITE_URL}/ar/blog/${a.id}`;
    return `    <item>
      <title>${esc(a.titleAr)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(a.date).toUTCString()}</pubDate>
      <description>${esc(a.excerptAr)}</description>
    </item>`;
  }).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>سليمان — مدونة متاجر سلة وزد</title>
    <link>${SITE_URL}/ar/blog</link>
    <description>مقالات عملية لأصحاب المتاجر: التأسيس، المنتجات، الدفع، الشحن، التصميم، التسويق والسيو.</description>
    <language>ar-SA</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400",
    },
  });
}

import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { NextRequest, NextResponse } from "next/server";
import { verifyClientToken } from "./lib/client-verify";
import { verifyPortalTokenEdge } from "./lib/portal/verify-edge";

const intlMiddleware = createMiddleware(routing);

// Matches /ar/dashboard, /en/dashboard, /fr/dashboard (but NOT /dashboard/login)
const CLIENT_DASHBOARD_RE = /^\/(?:ar|en|fr)\/dashboard(?!\/login)/;

// /ar/portal, /en/portal ... but NOT the login or invite-activation screens
const PORTAL_RE = /^\/(?:ar|en|fr)\/portal(?!\/(?:login|activate))/;

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /* الموقع كان يخدم صفحة كاملة على http بمفتاح 200، فكل صفحة لها نسختان عند
     جوجل، ووسوم hreflang في رد http كانت تشير إلى http نفسه. HSTS لا ينقذ
     الزائر الأول لأنه لم يرَ الترويسة بعد. التحويل هنا يعمل مهما كان إعداد
     المنطقة، و308 يحفظ الطريقة والجسم. */
  /* صفحة فقط: لا نمسّ طلبات RSC ولا النداءات الداخلية، حتى لا يدخل العامل في
     حلقة تحويل مع نفسه. */
  const wantsDocument =
    (request.method === "GET" || request.method === "HEAD") &&
    (request.headers.get("accept") ?? "").includes("text/html");
  if (wantsDocument && request.headers.get("x-forwarded-proto") === "http") {
    const secure = request.nextUrl.clone();
    secure.protocol = "https:";
    return NextResponse.redirect(secure, 308);
  }

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    /* روابط الفواتير الخاصة تعيش خارج شجرة اللغات: /invoice/<publicId>
       بلا بادئة لغة. تمريرها إلى وسيط next-intl كان سيحوّلها إلى
       /ar/invoice/<publicId> ويكسر الرابط المُرسل للعميل. */
    pathname.startsWith("/invoice") ||
    /* مناطق العملاء صفحات ثابتة في public/clients/<slug>/ بلا بادئة لغة،
       وتمريرها إلى next-intl كان سيحوّلها إلى /ar/clients/... فتُكسر. */
    pathname.startsWith("/clients") ||
    pathname.startsWith("/_next") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Protect client dashboard
  if (CLIENT_DASHBOARD_RE.test(pathname)) {
    const token = request.cookies.get("client-token")?.value;
    const locale = pathname.split("/")[1] || "ar";
    if (!token) {
      return NextResponse.redirect(new URL(`/${locale}/dashboard/login`, request.url));
    }
    const payload = await verifyClientToken(token);
    if (!payload) {
      return NextResponse.redirect(new URL(`/${locale}/dashboard/login`, request.url));
    }
  }

  // Protect the client portal
  if (PORTAL_RE.test(pathname)) {
    const token = request.cookies.get("portal-token")?.value;
    const locale = pathname.split("/")[1] || "ar";
    if (!token || !(await verifyPortalTokenEdge(token))) {
      return NextResponse.redirect(new URL(`/${locale}/portal/login`, request.url));
    }
  }

  // Pass the pathname to server components via header (used by dashboard layout)
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  const response = await intlMiddleware(
    new NextRequest(request.url, { headers: requestHeaders, method: request.method })
  );
  response.headers.set("x-pathname", pathname);

  /* next-intl re-sends the locale cookie on every response. A Set-Cookie on an
     HTML response is what stopped Cloudflare from caching any page at the edge,
     so every visitor paid for a full render. Keep the cookie only when it is
     actually changing (first visit, or a switch of language); once the browser
     already holds it, the response is byte-identical for everyone. */
  const sent = (response.headers as Headers & { getSetCookie?: () => string[] }).getSetCookie?.() ?? [];
  if (sent.length) {
    const held = request.cookies.get("NEXT_LOCALE")?.value;
    const keep = sent.filter((cookie) => {
      const match = /^NEXT_LOCALE=([^;]*)/.exec(cookie);
      return !(match && held === match[1]);
    });
    if (keep.length !== sent.length) {
      response.headers.delete("set-cookie");
      for (const cookie of keep) response.headers.append("set-cookie", cookie);
    }
  }

  /* Public pages are the same HTML for everyone: let the edge hold them for five
     minutes and keep serving the last copy for an hour while it refreshes, so a
     visitor in Cairo does not wait on a render. Only a 200 gets a shared
     lifetime: a redirect must not be cached, because the redirect off `/`
     depends on the visitor's language. Anything under the client dashboard or
     the admin area never gets one. */
  /* صفحات السجل الواحد (خدمة، مقال) تُرسم لكل طلب وتقرأ سجلها بمفتاحه: لا
     نضعها على الحافة أبدًا. رأس no-store من الصفحة لا يكفي إذا أضفنا هنا
     رأسًا يقول للـ CDN احتفظ بها 300 ثانية — والـ CDN يطيع الثاني. */
  const singleRecord = /^\/(ar|en|fr)\/(services|blog)\/[^/]+\/?$/.test(pathname);
  const shared = !singleRecord && !pathname.includes("/dashboard") && !pathname.startsWith("/admin");
  if (request.method === "GET" && shared && response.status === 200) {
    response.headers.set("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=3600");
    response.headers.set("CDN-Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");
  }

  return response;
}

export const config = {
  matcher: ["/((?!api|admin|invoice|clients|_next|.*\\..*).*)"],
};

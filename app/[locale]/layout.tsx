import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import MaintenanceScreen from "@/components/maintenance/MaintenanceScreen";
import { readSiteSettings } from "@/lib/site-settings";
import { getWhatsAppLink } from "@/lib/utils";

/* `template: "%s"` is deliberate: it cancels the root layout's
   "%s | Solimanx" so each page owns its full title. The fallback title and
   description below only apply to pages that set none of their own — they
   used to be Arabic-only and were served that way on /en and /fr too. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const fallback = {
    ar: {
      title: "تصميم متاجر سلة وزد في السعودية | Solimanx",
      description: "تصميم وتطوير متاجر سلة وزد، تحسين التحويل وSEO، الهوية البصرية والتسويق الرقمي.",
    },
    en: {
      title: "Salla & Zid Store Design in Saudi Arabia | Solimanx",
      description: "Salla and Zid store design and development, conversion optimization, SEO, branding and digital marketing.",
    },
    fr: {
      title: "Design de boutiques Salla & Zid en Arabie saoudite | Solimanx",
      description: "Design et développement de boutiques Salla et Zid, optimisation de conversion, SEO, identité et marketing digital.",
    },
  } as const;
  const data = fallback[(locale in fallback ? locale : "en") as keyof typeof fallback];

  return {
    title: { default: data.title, template: "%s" },
    description: data.description,
    openGraph: { type: "website", siteName: "Solimanx" },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "ar" | "en" | "fr")) {
    notFound();
  }

  /* Without this, next-intl reads the locale off the request headers and every
     page under here is rendered per request: the Worker spent 200-700 ms
     rendering HTML that never changed. Declaring the locale from the route
     segment is what lets the pages be prerendered. */
  setRequestLocale(locale);

  /* مفتاح الإغلاق: يُقرأ عبر كاش موسوم، فلا تصير الصفحات ديناميكية، ويظهر
     التغيير فورًا عند الحفظ. الإدارة و/api والفاتورة الخاصة خارج هذه الشجرة،
     فتبقى متاحة وهو مغلق. */
  const settings = await readSiteSettings();
  if (settings.maintenance.enabled) {
    const message = locale === "ar" ? settings.maintenance.messageAr : settings.maintenance.messageEn;
    return <MaintenanceScreen locale={locale} message={message} whatsapp={getWhatsAppLink()} />;
  }

  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
        {/* Wrapper div carries dir + lang — CSS [dir="rtl"] selectors work from here down */}
        <div
          dir={dir}
          lang={locale}
          id="locale-root"
          /* dvh so mobile browser chrome collapsing does not leave a gap */
          style={{ minHeight: "100dvh", overflowX: "hidden" }}
        >
          {children}
        </div>
    </NextIntlClientProvider>
  );
}

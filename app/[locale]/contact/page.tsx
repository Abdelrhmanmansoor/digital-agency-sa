import type { Metadata } from "next";
import SiteShell from "@/components/layout/SiteShell";
import { PageShell, PageHero, Section } from "@/components/layout/PageShell";
import LeadForm from "@/components/shared/LeadForm";
import { SITE_URL, hreflangMap } from "@/lib/site";

const seo = {
  ar: {
    title: "تواصل معنا | طلب عرض لتصميم متجر سلة أو زد | سليمان",
    description: "أرسل تفاصيل مشروعك واحصل على رد لتصميم متجر سلة أو زد أو موقع لمكتبك. نموذج قصير أو واتساب مباشر.",
    kicker: "تواصل",
    h1: "احكِ لنا عن مشروعك",
    lead: "اكتب تفاصيل بسيطة عن متجرك أو فكرتك، وسنرد عليك بالخطوات المناسبة. تفضّل واتساب؟ الزر أسفل النموذج.",
    crumbs: ["الرئيسية", "تواصل"],
  },
  en: {
    title: "Contact | Request a Salla or Zid Store Design Quote | Solimanx",
    description: "Send your project details and get a reply for a Salla or Zid store design or a website. Short form or direct WhatsApp.",
    kicker: "Contact",
    h1: "Tell us about your project",
    lead: "Share a few details about your store or idea and we will reply with the right next steps. Prefer WhatsApp? Use the link under the form.",
    crumbs: ["Home", "Contact"],
  },
} as const;

/* French reads the English page body; the metadata is French so the tab and the
   search result are, and it says only what the page is: a way to ask for a quote. */
const frMeta = {
  title: "Contact | Devis pour une boutique Salla ou Zid | Solimanx",
  description:
    "Décrivez votre boutique et votre besoin : nous répondons avec un devis écrit, un délai et le détail de ce qui est inclus.",
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === "ar" ? "ar" : "en";
  const d = locale === "fr" ? frMeta : seo[lang];
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical: `${SITE_URL}/${locale}/contact`, languages: hreflangMap("/contact") },
    robots: { index: true, follow: true },
  };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = locale === "ar" ? "ar" : "en";
  const d = seo[lang];
  return (
    <SiteShell>
      <PageShell>
        <PageHero
          kicker={d.kicker}
          title={d.h1}
          lead={d.lead}
          crumbs={[{ label: d.crumbs[0], href: `/${locale}` }, { label: d.crumbs[1] }]}
        />
        <Section tone="surface">
          <LeadForm locale={locale} source="contact" />
        </Section>
      </PageShell>
    </SiteShell>
  );
}

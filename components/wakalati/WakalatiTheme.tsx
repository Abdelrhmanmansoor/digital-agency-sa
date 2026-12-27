import { FAQ, PLANS, SETUP_OFFER, SIZES, STEPS, BLOCKS } from "@/lib/wakalati/data";
import { getWhatsAppLink } from "@/lib/utils";
import { PageShell } from "@/components/layout/PageShell";
import Assistant from "./Assistant";
import { BlockGallery, BlockImage, Demos } from "./Showroom";
import { StoreReader, Uploader } from "./Tools";
import styles from "./Wakalati.module.css";

/* The Wakalati theme's own page: what it does, ready layouts, setup, tools,
   the assistant and the packages. Texts and prices live in lib/wakalati/data.ts. */

const NAV: [string, string][] = [
  ["blocks", "العناصر"],
  ["demos", "ترتيبات جاهزة"],
  ["setup", "التركيب"],
  ["assistant", "المساعد"],
  ["tools", "الأدوات"],
  ["packages", "الباقات"],
  ["faq", "الأسئلة"],
];

const HERO = ["hero-studio", "products", "stats", "portfolio", "pricing", "faq"];

function Head({ title, text }: { title: string; text: string }) {
  return (
    <div className={styles.head}>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}

export default function WakalatiTheme() {
  const help = getWhatsAppLink("مرحبًا، أحتاج مساعدة في ثيم وكالتي:");
  return (
    <PageShell>
      <div dir="rtl" lang="ar">
        <section className={styles.hero} data-own-spacing>
          <div className={styles.heroInner}>
            <div>
              <h1>ثيم وكالتي لمتاجر الوكالات على سلة</h1>
              <p>
                {BLOCKS.length} عنصرًا جاهزًا للصفحة الرئيسية، وصفحة خدمة تقنع العميل، وأدوات مجانية تساعدك تضبط كل شيء بنفسك.
              </p>
              <div className={styles.actions}>
                <a href="#assistant" className="btn-primary">جرّب المساعد مجانًا</a>
                <a href="#blocks" className="btn-secondary">شاهد العناصر</a>
              </div>
              <p className={styles.status}>الثيم قيد التحضير للنشر في متجر ثيمات سلة.</p>
            </div>
            <div className={styles.heroShow} aria-hidden="true">
              <div>
                {[0, 1].map((copy) => (
                  <div key={copy}>{HERO.map((slug, i) => <BlockImage key={slug} slug={slug} eager={copy === 0 && i < 2} />)}</div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <nav className={styles.nav} aria-label="أقسام الصفحة">
          <div>{NAV.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div>
        </nav>

        <section id="blocks" className={styles.section} data-own-spacing>
          <Head title="كل عنصر وما يفعله" text="اضغط على أي عنصر لترى شكله وطريقة ضبطه خطوة بخطوة." />
          <BlockGallery />
        </section>

        <section id="demos" className={styles.section} data-own-spacing>
          <Head title="ترتيبات جاهزة لصفحتك" text="اختر ما يشبه نشاطك وانقل نفس الترتيب إلى متجرك، أو جرّب ترتيبًا عشوائيًا." />
          <Demos />
        </section>

        <section id="setup" className={styles.section} data-own-spacing>
          <Head title="من التركيب إلى النشر" text="ست خطوات بالترتيب. لا تحتاج أي كود." />
          <ol className={styles.steps}>
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden="true">{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                <ul>{step.items.map((item) => <li key={item}>{item}</li>)}</ul>
              </li>
            ))}
          </ol>
          <div className={styles.sizes}>
            <h3>مقاسات الصور والفيديو</h3>
            <div>
              <table>
                <thead><tr><th scope="col">المكان</th><th scope="col">المقاس بالبكسل</th><th scope="col">نصيحة</th></tr></thead>
                <tbody>
                  {SIZES.map(([place, size, tip]) => (
                    <tr key={place}><th scope="row">{place}</th><td>{size}</td><td>{tip}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="assistant" className={styles.section} data-own-spacing>
          <Head title="اطلب التعديل بلهجتك" text="المساعد يعرف أجزاء الثيم بأسمائها. يعطيك الكود ومعاينته، ويدلك على الإعداد عندما لا تحتاج كودًا." />
          <Assistant help={help} />
        </section>

        <section id="tools" className={styles.section} data-own-spacing>
          <Head title="أدوات توفر عليك الوقت" text="اقرأ متجرك، وارفع ملفاتك، بدون تطبيقات إضافية." />
          <div className={styles.tools}>
            <StoreReader />
            <Uploader help={getWhatsAppLink("مرحبًا، أريد رفع فيديو لثيم وكالتي.")} />
          </div>
        </section>

        <section id="packages" className={styles.section} data-own-spacing>
          <Head title="تحب أن ننفذ عنك؟" text="الأدوات مجانية دائمًا. الباقات لمن يريد فريقًا ينفذ التعديلات بدلًا عنه، وتوقفها متى شئت." />
          <ul className={styles.plans}>
            {PLANS.map((plan) => (
              <li key={plan.id} data-best={plan.best || undefined}>
                <h3>{plan.name}{plan.best && <span>ننصح بها</span>}</h3>
                <p>{plan.for}</p>
                <p className={styles.price}><strong>{plan.price}</strong> ر.س <small>{plan.per}</small></p>
                <ul>{plan.items.map((item) => <li key={item}>{item}</li>)}</ul>
                {plan.price ? (
                  <a className={plan.best ? "btn-primary" : "btn-secondary"} href={getWhatsAppLink(`مرحبًا، أريد باقة «${plan.name}» لثيم وكالتي (${plan.price} ر.س ${plan.per}).`)} target="_blank" rel="noreferrer">اطلب الباقة</a>
                ) : (
                  <a className="btn-secondary" href="#assistant">ابدأ الآن</a>
                )}
              </li>
            ))}
          </ul>
          <div className={styles.setupOffer}>
            <div>
              <h3>{SETUP_OFFER.name}: {SETUP_OFFER.price} ر.س</h3>
              <p>{SETUP_OFFER.text}</p>
            </div>
            <a className="btn-primary" href={getWhatsAppLink(`مرحبًا، أريد «${SETUP_OFFER.name}» لثيم وكالتي.`)} target="_blank" rel="noreferrer">اطلب التركيب</a>
          </div>
          <p className={styles.note}>التعديل الشكلي هو تغيير واحد في اللون أو المقاس أو الترتيب أو النص. نؤكد التفاصيل معك على واتساب قبل أي دفع. رسوم ثيم سلة وباقتها منفصلة.</p>
        </section>

        <section id="faq" className={styles.section} data-own-spacing>
          <Head title="أسئلة تتكرر" text="لم تجد إجابتك؟ اسأل المساعد أو راسلنا." />
          <div className={styles.faq}>
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { readWorkEntries } from "@/lib/work-showcase";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";

export default async function PortfolioPage() {
  if (!(await getSession())) redirect("/admin");

  /* معرض الرئيسية الحقيقي: أعمال الكود + سجلات المخزن، بحالتها. */
  const rows = await readWorkEntries();
  const live = rows.filter((entry) => entry.published).length;
  const hidden = rows.length - live;

  return (
    <Desk active="/admin/portfolio" section="المحتوى" title="نماذج الأعمال" subtitle="الأعمال المعروضة في الموقع، وترتيب ظهورها.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>معرض الأعمال</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          {rows.length} <span style={{ fontSize: 16, fontWeight: 600 }}>عمل</span>
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {rows.length === 0
            ? "ما فيه أعمال بعد."
            : `${live} في معرض الرئيسية${hidden > 0 ? ` · ${hidden} مخفي` : ""}`}
        </p>
        <div className={styles.actions} style={{ marginTop: 4 }}>
          <Link href="/admin/portfolio/new" prefetch={false} className={styles.action} style={{ minHeight: 46, padding: "10px 16px", fontSize: 14.5 }}>
            + عمل جديد
          </Link>
        </div>
      </section>

      <DeskSection title="كل الأعمال">
        {rows.length > 0 ? (
          <ul className={styles.list}>
            {rows.map((entry) => (
              <li key={entry.key}>
                <Link href={`/admin/portfolio/${entry.key}`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto", opacity: entry.published ? 1 : 0.7 }}>
                  <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 20, background: entry.published ? "#e8f3ea" : "#f0eeea", color: entry.published ? "#1f5b3a" : "#6b675f" }}>
                        {entry.published ? "في الرئيسية" : "مخفي"}
                      </span>
                      <small style={{ fontSize: 10.5, direction: "ltr" }}>{entry.domain}</small>
                    </span>
                    <strong style={{ fontSize: 14.5, overflowWrap: "anywhere" }} dir="auto">{entry.name}</strong>
                    <small style={{ fontSize: 11.5 }} dir="ltr">{entry.url || "بلا رابط"}</small>
                  </span>
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}><Icon name="grid" /></span>
            <h3>ما فيه أعمال بعد</h3>
            <p>أضف عملًا ليظهر في معرض الموقع.</p>
            <Link href="/admin/portfolio/new" prefetch={false} className={styles.action} style={{ minHeight: 44 }}>إضافة عمل</Link>
          </div>
        )}
      </DeskSection>
    </Desk>
  );
}

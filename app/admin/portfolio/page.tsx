import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { projectsDB, type Project } from "@/lib/db";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";

const CATEGORY_LABELS: Record<string, string> = {
  salla: "متاجر سلة",
  zid: "متاجر زد",
  websites: "مواقع",
  branding: "هوية بصرية",
  marketing: "تسويق",
};

export default async function PortfolioPage() {
  if (!(await getSession())) redirect("/admin");

  const projects = await projectsDB.getAll();
  const featured = projects.filter((project) => project.featured).length;
  const rows = [...projects].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <Desk active="/admin/portfolio" section="المحتوى" title="نماذج الأعمال" subtitle="الأعمال المعروضة في الموقع، وترتيب ظهورها.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>معرض الأعمال</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          {projects.length} <span style={{ fontSize: 16, fontWeight: 600 }}>عمل</span>
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {projects.length === 0
            ? "ما فيه أعمال بعد."
            : featured > 0
              ? `${featured} منها مميّز في الصفحة الرئيسية`
              : "ولا واحد منها مميّز في الرئيسية"}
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
            {rows.map((project: Project) => (
              <li key={project.id}>
                <Link href={`/admin/portfolio/${project.id}/edit`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
                  <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                      {project.featured && (
                        <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 20, background: "#fcf0c9", color: "var(--ochre)" }}>
                          مميّز
                        </span>
                      )}
                      <small style={{ fontSize: 10.5 }}>{CATEGORY_LABELS[project.category] ?? project.category}</small>
                    </span>
                    <strong style={{ fontSize: 14.5, overflowWrap: "anywhere" }} dir="auto">{project.nameAr || project.nameEn}</strong>
                    <small style={{ fontSize: 11.5 }} dir="ltr">{project.url && project.url !== "#" ? project.url : "بلا رابط"}</small>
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

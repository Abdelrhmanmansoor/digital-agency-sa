import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { readWorkEntries } from "@/lib/work-showcase";
import { Desk, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import ProjectEditor from "@/components/admin/ProjectEditor";

export default async function PortfolioEditorPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const { id } = await params;
  const entry = (await readWorkEntries()).find((item) => item.key === id);
  if (!entry) notFound();
  /* نمرّر الشكل الذي يفهمه المحرّر: عمل الكود كما هو، والسجل كما حُفظ. */
  const project = {
    id: entry.key,
    published: entry.published,
    nameAr: entry.name,
    /* لا نملأ الحقول الإنجليزية بالعربي: ما لا نعرفه يبقى فارغًا، ولا يُكتب
       إلا إن كتبه هو. */
    nameEn: "",
    descriptionAr: entry.note ?? "",
    descriptionEn: "",
    category: "salla",
    image: entry.fallback ?? entry.shot ?? "",
    url: entry.url,
    featured: false,
    order: entry.order,
    createdAt: "",
  };

  return (
    <Desk active="/admin/portfolio" section="المحتوى" title={project.nameAr} subtitle={project.category}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Link href="/admin/portfolio" prefetch={false} className={styles.link}>
          <Icon name="back" />
          كل الأعمال
        </Link>
      </div>
      <ProjectEditor project={project} mode="edit" />
    </Desk>
  );
}

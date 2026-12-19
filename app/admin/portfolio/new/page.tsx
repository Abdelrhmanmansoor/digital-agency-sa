import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Desk, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import ProjectEditor from "@/components/admin/ProjectEditor";

export default async function NewProjectPage() {
  if (!(await getSession())) redirect("/admin");

  return (
    <Desk active="/admin/portfolio" section="المحتوى" title="عمل جديد" subtitle="الاسم والصورة يكفيان ليظهر في المعرض.">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Link href="/admin/portfolio" prefetch={false} className={styles.link}>
          <Icon name="back" />
          كل الأعمال
        </Link>
      </div>
      <ProjectEditor mode="new" />
    </Desk>
  );
}

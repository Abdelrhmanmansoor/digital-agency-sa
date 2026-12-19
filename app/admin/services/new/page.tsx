import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { CATALOG_CATEGORIES } from "@/lib/services-catalog";
import { Desk, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import ServiceEditor from "@/components/admin/ServiceEditor";

export default async function NewServicePage() {
  if (!(await getSession())) redirect("/admin");

  return (
    <Desk active="/admin/services" section="المحتوى" title="خدمة جديدة" subtitle="اسمها بالعربي والإنجليزي، ورابطها، ثم تحفظ وتصير صفحتها حيّة.">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Link href="/admin/services" prefetch={false} className={styles.link}>
          <Icon name="back" />
          كل الخدمات
        </Link>
      </div>
      <ServiceEditor service={null} categories={CATALOG_CATEGORIES} isStatic={false} mode="new" />
    </Desk>
  );
}

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { CATALOG_CATEGORIES } from "@/lib/services-catalog";
import { isStaticService, readService } from "@/lib/services-store";
import { Desk, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import ServiceEditor from "@/components/admin/ServiceEditor";

export default async function ServiceEditorPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const { slug } = await params;
  const service = await readService(decodeURIComponent(slug));
  if (!service) notFound();

  return (
    <Desk active="/admin/services" section="المحتوى" title={service.ar} subtitle={service.slug}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Link href="/admin/services" prefetch={false} className={styles.link}>
          <Icon name="back" />
          كل الخدمات
        </Link>
        {service.published === false && (
          <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 20, background: "#f0eeea", color: "#6b675f" }}>
            مخفية
          </span>
        )}
      </div>
      <ServiceEditor service={service} categories={CATALOG_CATEGORIES} isStatic={isStaticService(service.slug)} mode="edit" />
    </Desk>
  );
}

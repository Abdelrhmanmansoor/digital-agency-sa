import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireActor } from "@/lib/portal/auth";
import PortalLogout from "./PortalLogout";

export const metadata = { robots: { index: false, follow: false } };

export default async function PortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const pathname = (await headers()).get("x-pathname") ?? "";
  const isPublic = pathname.includes("/portal/login") || pathname.includes("/portal/activate");

  if (isPublic) return <>{children}</>;

  const actor = await requireActor();
  if (!actor) redirect(`/${locale}/portal/login`);

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0A", color: "#FAFAF7" }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          padding: "16px 22px",
          borderBottom: "1px solid rgba(250,250,247,0.10)",
          background: "#0d0d0d",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <a href={`/${locale}/portal`} style={{ color: "#FAFAF7", textDecoration: "none", fontWeight: 700, letterSpacing: 1 }}>
            سليمان <span style={{ color: "#C8A962" }}>|</span> Solimanx
          </a>
          <span style={{ fontSize: 12, color: "#8b8578" }}>لوحة العملاء</span>
          {actor.role === "client" ? (
            <nav style={{ display: "flex", gap: 14, fontSize: 13 }}>
              <a href={`/${locale}/portal`} style={{ color: "#cfcabd", textDecoration: "none" }}>
                المشاريع
              </a>
              <a href={`/${locale}/portal/invoices`} style={{ color: "#cfcabd", textDecoration: "none" }}>
                الفواتير
              </a>
            </nav>
          ) : null}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 13, color: "#cfcabd" }}>{actor.name || actor.email}</span>
          <PortalLogout locale={locale} />
        </div>
      </header>
      <main style={{ maxWidth: 980, margin: "0 auto", padding: "28px 18px 60px" }}>{children}</main>
    </div>
  );
}

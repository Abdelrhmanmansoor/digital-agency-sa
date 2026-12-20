import { redirect } from "next/navigation";
import { requireActor } from "@/lib/portal/auth";
import PortalLoginForm from "./PortalLoginForm";

export const metadata = { robots: { index: false, follow: false } };

export default async function PortalLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const actor = await requireActor();
  if (actor) redirect(actor.role === "admin" ? "/admin/portal" : `/${locale}/portal`);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#0A0A0A",
        color: "#FAFAF7",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 26, letterSpacing: 2, fontWeight: 700 }}>
          سليمان <span style={{ color: "#C8A962" }}>|</span> Solimanx
        </div>
        <div
          style={{
            background: "#111110",
            border: "1px solid rgba(200,169,98,0.22)",
            borderRadius: 16,
            padding: "28px 24px",
          }}
        >
          <h1 style={{ color: "#FAFAF7", fontSize: 20, margin: "0 0 6px" }}>دخول لوحة العملاء</h1>
          <p style={{ color: "#8b8578", fontSize: 13, margin: "0 0 22px" }}>
            تابع مشروعك، ارفع ملفاتك، وشوف حالة كل مرحلة.
          </p>
          <PortalLoginForm locale={locale} />
        </div>
      </div>
    </div>
  );
}

import { redirect } from "next/navigation";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { users } from "@/lib/portal/store";
import ChangePasswordForm from "./ChangePasswordForm";

export const metadata = { robots: { index: false, follow: false } };

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const actor = await requireActor();
  if (!actor) redirect(`/${locale}/portal/login`);
  if (actor.role === "admin") redirect("/admin/portal");
  if (!kvConfigured()) return <p style={{ color: "#cfcabd" }}>قاعدة البيانات لسه مش متوصلة.</p>;

  const user = await users.byId(actor.sub);
  if (!user) redirect(`/${locale}/portal/login`);

  const card: React.CSSProperties = {
    background: "#111110",
    border: "1px solid rgba(250,250,247,0.10)",
    borderRadius: 14,
    padding: 18,
  };

  return (
    <div style={{ display: "grid", gap: 18, maxWidth: 520 }}>
      <h1 style={{ color: "#FAFAF7", fontSize: 22, margin: 0 }}>حسابي</h1>

      <div style={card}>
        <div style={{ fontSize: 13, color: "#8b8578", marginBottom: 6 }}>الاسم</div>
        <div style={{ fontSize: 15, marginBottom: 14 }}>{user.name}</div>
        <div style={{ fontSize: 13, color: "#8b8578", marginBottom: 6 }}>الإيميل</div>
        <div style={{ fontSize: 15, marginBottom: 14 }}>{user.email}</div>
        {user.phone ? (
          <>
            <div style={{ fontSize: 13, color: "#8b8578", marginBottom: 6 }}>الجوال</div>
            <div style={{ fontSize: 15 }}>{user.phone}</div>
          </>
        ) : null}
        <p style={{ fontSize: 12, color: "#6a675f", margin: "14px 0 0" }}>
          لو محتاج تغيّر الإيميل أو الاسم، كلّم سليمان.
        </p>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>تغيير الباسورد</h2>
        <ChangePasswordForm />
      </div>
    </div>
  );
}

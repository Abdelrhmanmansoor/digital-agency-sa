import ActivateForm from "./ActivateForm";

export const metadata = { robots: { index: false, follow: false } };

export default async function ActivatePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { locale } = await params;
  const { token } = await searchParams;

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
      <div style={{ width: "100%", maxWidth: 420 }}>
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
          <h1 style={{ color: "#FAFAF7", fontSize: 20, margin: "0 0 6px" }}>تفعيل حسابك</h1>
          <p style={{ color: "#8b8578", fontSize: 13, margin: "0 0 22px" }}>
            اختار باسورد لحسابك، وبعدها تدخل بلوحة العملاء في أي وقت.
          </p>
          <ActivateForm token={token ?? ""} locale={locale} />
        </div>
      </div>
    </div>
  );
}

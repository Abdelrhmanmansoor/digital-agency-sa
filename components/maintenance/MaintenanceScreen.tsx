import Link from "next/link";
import Image from "next/image";

/* صفحة الإغلاق: نفس ورقة الموقع (كريم، حبر، مغرة) برسالة يكتبها هو.
   لا شيء من محتوى الموقع يظهر تحتها، ولا رابط داخلي غير واتساب والإدارة. */
export default function MaintenanceScreen({
  locale,
  message,
  whatsapp,
}: {
  locale: string;
  message: string;
  whatsapp: string;
}) {
  const ar = locale === "ar";
  return (
    <div
      dir={ar ? "rtl" : "ltr"}
      lang={locale}
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: "28px 20px",
        background: "#f7f5ef",
        color: "#0b0c0e",
        fontFamily: "var(--font-arabic), Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          background: "#fffefa",
          border: "1px solid #e6e0d5",
          borderRadius: 18,
          padding: "30px 22px",
          display: "grid",
          gap: 16,
          justifyItems: "center",
          textAlign: "center",
          boxShadow: "0 18px 50px #20160a12",
        }}
      >
        <Image src="/opt/logo-ink-208.webp" alt="سليمان" width={104} height={37} unoptimized priority />
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: ".08em",
            color: "#725200",
            background: "#fcf0c9",
            border: "1px solid #ead49a",
            borderRadius: 999,
            padding: "4px 12px",
          }}
        >
          {ar ? "صيانة" : "Maintenance"}
        </span>
        <h1 style={{ margin: 0, fontSize: "clamp(24px, 6vw, 30px)", lineHeight: 1.3, letterSpacing: "-.02em" }}>
          {ar ? "نرجع بعد قليل" : "Back in a moment"}
        </h1>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, color: "#4a463d" }}>{message}</p>
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            marginTop: 4,
            minHeight: 48,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 22px",
            borderRadius: 12,
            background: "#0b0c0e",
            color: "#fffcf4",
            fontWeight: 700,
            fontSize: 15,
            textDecoration: "none",
            width: "100%",
            maxWidth: 320,
          }}
        >
          {ar ? "راسلنا على واتساب" : "Message us on WhatsApp"}
        </a>
        <Link href="/admin" style={{ fontSize: 12, color: "#725200", fontWeight: 700, textDecoration: "none" }}>
          {ar ? "دخول الإدارة" : "Admin sign in"}
        </Link>
      </div>
    </div>
  );
}

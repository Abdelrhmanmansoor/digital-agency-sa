import type { Metadata } from "next";
import "../tailwind-utilities.css";
import Link from "next/link";
import { readSiteSettingsFresh } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "لوحة التحكم",
  description: "Admin Dashboard",
  robots: "noindex,nofollow",
};

/* شريط ثابت أعلى اللوحة كلها حين يكون الموقع مغلقًا: إغلاق يُنسى أسوأ من
   ألّا يوجد مفتاح، فالحالة لازم تكون ظاهرة في كل شاشة إدارية. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let closed = false;
  try {
    closed = (await readSiteSettingsFresh()).maintenance.enabled;
  } catch {
    closed = false;
  }

  return (
    <div style={{ background: "#FAFAF7", color: "#0A0A0A", minHeight: "100vh" }}>
      {closed && (
        <div
          role="status"
          dir="rtl"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            flexWrap: "wrap",
            padding: "9px 14px",
            background: "#8a2f1d",
            color: "#fff7f3",
            fontFamily: "var(--font-arabic), Arial, sans-serif",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          <span>الموقع مغلق الآن: الزوار يشوفون صفحة الصيانة.</span>
          <Link href="/admin/settings" style={{ color: "#fff7f3", textDecoration: "underline" }}>
            افتحه من الإعدادات
          </Link>
        </div>
      )}
      {children}
    </div>
  );
}

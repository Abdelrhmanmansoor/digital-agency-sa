"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function PortalLogout({ locale }: { locale: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/portal/auth/logout", { method: "POST" });
        router.push(`/${locale}/portal/login`);
        router.refresh();
      }}
      style={{
        background: "transparent",
        border: "1px solid rgba(250,250,247,0.22)",
        color: "#FAFAF7",
        borderRadius: 8,
        padding: "8px 14px",
        fontSize: 13,
        cursor: "pointer",
        opacity: busy ? 0.6 : 1,
      }}
    >
      خروج
    </button>
  );
}

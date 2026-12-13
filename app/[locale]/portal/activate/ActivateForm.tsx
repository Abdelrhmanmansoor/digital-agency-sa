"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const ERROR_MESSAGES: Record<string, string> = {
  invite_not_found: "رابط التفعيل مش صح",
  invite_expired: "الرابط انتهت صلاحيته، اطلب رابط جديد",
  invalid_input: "الباسورد لازم 8 حروف على الأقل",
};

export default function ActivateForm({ token, locale }: { token: string; locale: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 10,
    border: "1px solid rgba(250,250,247,0.16)",
    background: "#0A0A0A",
    color: "#FAFAF7",
    fontSize: 15,
    marginBottom: 14,
    outline: "none",
  };

  if (!token) {
    return <p style={{ color: "#e08a8a", fontSize: 14 }}>الرابط ناقص. افتح الرابط اللي وصلك كامل.</p>;
  }

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (password.length < 8) {
          setError("الباسورد لازم 8 حروف على الأقل");
          return;
        }
        if (password !== confirm) {
          setError("الباسوردين مش زي بعض");
          return;
        }
        setBusy(true);
        setError("");
        try {
          const res = await fetch("/api/portal/auth/activate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token, password }),
          });
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          if (!res.ok) {
            setError(ERROR_MESSAGES[data.error ?? ""] ?? "حصلت مشكلة، جرّب تاني");
            return;
          }
          router.push(`/${locale}/portal`);
          router.refresh();
        } catch {
          setError("حصلت مشكلة في الاتصال، جرّب تاني");
        } finally {
          setBusy(false);
        }
      }}
    >
      <input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="الباسورد الجديد"
        autoComplete="new-password"
        required
        style={inputStyle}
      />
      <input
        type="password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        placeholder="تأكيد الباسورد"
        autoComplete="new-password"
        required
        style={inputStyle}
      />
      {error ? <p style={{ color: "#e08a8a", fontSize: 13, margin: "0 0 12px" }}>{error}</p> : null}
      <button
        type="submit"
        disabled={busy}
        style={{
          width: "100%",
          padding: "13px 16px",
          borderRadius: 10,
          border: "none",
          background: "#C8A962",
          color: "#0A0A0A",
          fontWeight: 700,
          fontSize: 15,
          cursor: busy ? "progress" : "pointer",
          opacity: busy ? 0.7 : 1,
        }}
      >
        {busy ? "بيتفعّل..." : "تفعيل الحساب"}
      </button>
    </form>
  );
}

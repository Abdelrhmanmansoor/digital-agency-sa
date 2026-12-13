"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "الإيميل أو الباسورد غلط",
  missing_credentials: "اكتب الإيميل والباسورد",
  storage_not_configured: "النظام لسه مش متظبط، بلّغني",
};

export default function PortalLoginForm({ locale }: { locale: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError("");
        try {
          const res = await fetch("/api/portal/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
          const data = (await res.json().catch(() => ({}))) as { error?: string; role?: string };
          if (!res.ok) {
            setError(ERROR_MESSAGES[data.error ?? ""] ?? "حصلت مشكلة، جرّب تاني");
            return;
          }
          router.push(data.role === "admin" ? "/admin/portal" : `/${locale}/portal`);
          router.refresh();
        } catch {
          setError("حصلت مشكلة في الاتصال، جرّب تاني");
        } finally {
          setBusy(false);
        }
      }}
    >
      <input
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="الإيميل"
        autoComplete="email"
        required
        style={inputStyle}
      />
      <input
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="الباسورد"
        autoComplete="current-password"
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
        {busy ? "بيدخل..." : "دخول"}
      </button>
    </form>
  );
}

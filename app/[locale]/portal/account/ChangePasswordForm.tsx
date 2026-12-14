"use client";

import { useState } from "react";

const ERRORS: Record<string, string> = {
  wrong_password: "الباسورد الحالي غلط",
  password_too_short: "الباسورد الجديد لازم 8 حروف على الأقل",
};

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const field: React.CSSProperties = {
    width: "100%",
    padding: "11px 13px",
    borderRadius: 10,
    border: "1px solid rgba(250,250,247,0.16)",
    background: "#0A0A0A",
    color: "#FAFAF7",
    fontSize: 14,
    marginBottom: 12,
    outline: "none",
  };

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (newPassword !== confirm) {
          setError("الباسوردين مش زي بعض");
          return;
        }
        setBusy(true);
        setError("");
        setDone(false);
        try {
          const res = await fetch("/api/portal/account/password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currentPassword, newPassword }),
          });
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          if (!res.ok) {
            setError(ERRORS[data.error ?? ""] ?? "مش عارف أغيّره دلوقتي، جرّب تاني");
            return;
          }
          setDone(true);
          setCurrentPassword("");
          setNewPassword("");
          setConfirm("");
        } catch {
          setError("مشكلة في الاتصال، جرّب تاني");
        } finally {
          setBusy(false);
        }
      }}
    >
      <input
        type="password"
        value={currentPassword}
        onChange={(event) => setCurrentPassword(event.target.value)}
        placeholder="الباسورد الحالي"
        autoComplete="current-password"
        required
        style={field}
      />
      <input
        type="password"
        value={newPassword}
        onChange={(event) => setNewPassword(event.target.value)}
        placeholder="الباسورد الجديد"
        autoComplete="new-password"
        required
        style={field}
      />
      <input
        type="password"
        value={confirm}
        onChange={(event) => setConfirm(event.target.value)}
        placeholder="تأكيد الباسورد الجديد"
        autoComplete="new-password"
        required
        style={field}
      />
      {error ? <p style={{ color: "#e08a8a", fontSize: 13, margin: "0 0 10px" }}>{error}</p> : null}
      {done ? <p style={{ color: "#6fbf8b", fontSize: 13, margin: "0 0 10px" }}>اتغيّر.</p> : null}
      <button
        type="submit"
        disabled={busy}
        style={{
          padding: "11px 18px",
          borderRadius: 8,
          border: "none",
          background: "#C8A962",
          color: "#0A0A0A",
          fontWeight: 700,
          fontSize: 13,
          cursor: busy ? "progress" : "pointer",
          opacity: busy ? 0.7 : 1,
        }}
      >
        {busy ? "بيتغيّر..." : "غيّر الباسورد"}
      </button>
    </form>
  );
}

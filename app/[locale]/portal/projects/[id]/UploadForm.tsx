"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

const ERROR_MESSAGES: Record<string, string> = {
  file_too_large: "الملف أكبر من 5 ميجا",
  file_type_not_allowed: "نوع الملف ده مش مسموح",
  file_required: "اختار ملف الأول",
};

export default function UploadForm({
  projectId,
  isAdmin = false,
}: {
  projectId: string;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState("requirement");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        const file = inputRef.current?.files?.[0];
        if (!file) {
          setError(ERROR_MESSAGES.file_required);
          return;
        }
        setBusy(true);
        setError("");
        setMessage("");
        const body = new FormData();
        body.append("file", file);
        body.append("projectId", projectId);
        body.append("kind", kind);
        try {
          const res = await fetch("/api/portal/files", { method: "POST", body });
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          if (!res.ok) {
            setError(ERROR_MESSAGES[data.error ?? ""] ?? "الرفع فشل، جرّب تاني");
            return;
          }
          setMessage("اترفع، ووصل الطرف التاني إشعار.");
          if (inputRef.current) inputRef.current.value = "";
          router.refresh();
        } catch {
          setError("مشكلة في الاتصال، جرّب تاني");
        } finally {
          setBusy(false);
        }
      }}
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 10,
        alignItems: "center",
        background: "#0d0d0d",
        border: "1px dashed rgba(200,169,98,0.35)",
        borderRadius: 12,
        padding: 14,
      }}
    >
      <input
        ref={inputRef}
        type="file"
        style={{ color: "#cfcabd", fontSize: 13, flex: "1 1 220px" }}
        accept="image/*,.pdf,.zip,.doc,.docx,.xls,.xlsx,.pptx,.txt,.csv"
      />
      {isAdmin ? (
        <select
          value={kind}
          onChange={(event) => setKind(event.target.value)}
          style={{
            background: "#0A0A0A",
            color: "#FAFAF7",
            border: "1px solid rgba(250,250,247,0.16)",
            borderRadius: 8,
            padding: "9px 10px",
            fontSize: 13,
          }}
        >
          <option value="requirement">متطلبات</option>
          <option value="deliverable">تسليم</option>
          <option value="reference">مرجع</option>
          <option value="invoice">فاتورة</option>
          <option value="other">أخرى</option>
        </select>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        style={{
          padding: "10px 18px",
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
        {busy ? "بيرفع..." : "ارفع ملف"}
      </button>
      {message ? <span style={{ color: "#6fbf8b", fontSize: 13, flexBasis: "100%" }}>{message}</span> : null}
      {error ? <span style={{ color: "#e08a8a", fontSize: 13, flexBasis: "100%" }}>{error}</span> : null}
    </form>
  );
}

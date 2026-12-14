"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export interface ThreadMessage {
  id: string;
  authorRole: "client" | "admin";
  authorName: string;
  body: string;
  createdAt: string;
}

function formatTime(value: string, locale: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessageThread({
  projectId,
  messages,
  locale = "ar",
  viewerRole,
}: {
  projectId: string;
  messages: ThreadMessage[];
  locale?: string;
  viewerRole: "client" | "admin";
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
        {messages.length === 0 ? (
          <p style={{ color: "#8b8578", fontSize: 14, margin: 0 }}>
            لسه مفيش رسائل. أي حاجة محتاج توضحها اكتبها هنا.
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.authorRole === viewerRole;
            return (
              <div
                key={message.id}
                style={{
                  alignSelf: mine ? "flex-end" : "flex-start",
                  background: mine ? "rgba(200,169,98,0.14)" : "#111110",
                  border: `1px solid ${mine ? "rgba(200,169,98,0.35)" : "rgba(250,250,247,0.08)"}`,
                  borderRadius: 12,
                  padding: "12px 14px",
                  maxWidth: "88%",
                }}
              >
                <div style={{ fontSize: 11, color: "#8b8578", marginBottom: 6 }}>
                  {message.authorName} · {formatTime(message.createdAt, locale)}
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{message.body}</div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const text = body.trim();
          if (!text) return;
          setBusy(true);
          setError("");
          try {
            const res = await fetch(`/api/portal/projects/${projectId}/messages`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ body: text }),
            });
            if (!res.ok) {
              setError("الرسالة مبعتتش، جرّب تاني");
              return;
            }
            setBody("");
            router.refresh();
          } catch {
            setError("مشكلة في الاتصال، جرّب تاني");
          } finally {
            setBusy(false);
          }
        }}
        style={{ display: "flex", gap: 8, alignItems: "flex-end" }}
      >
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="اكتب رسالتك..."
          rows={2}
          style={{
            flex: 1,
            padding: "11px 13px",
            borderRadius: 10,
            border: "1px solid rgba(250,250,247,0.16)",
            background: "#0A0A0A",
            color: "#FAFAF7",
            fontSize: 14,
            resize: "vertical",
            outline: "none",
          }}
        />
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
          {busy ? "..." : "إرسال"}
        </button>
      </form>
      {error ? <p style={{ color: "#e08a8a", fontSize: 13, margin: "8px 0 0" }}>{error}</p> : null}
    </div>
  );
}

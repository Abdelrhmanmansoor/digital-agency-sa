"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import MessageThread, { type ThreadMessage } from "@/components/portal/MessageThread";
import UploadForm from "@/app/[locale]/portal/projects/[id]/UploadForm";

interface StageRow {
  key: string;
  titleAr: string;
  status: string;
  note: string;
  clientVisible: boolean;
}

const STATUS_AR: Record<string, string> = {
  draft: "بانتظار البدء",
  active: "شغّال",
  paused: "متوقف",
  review: "مراجعة",
  delivered: "اتسلّم",
  completed: "مكتمل",
  cancelled: "ملغي",
  pending: "لسه",
  done: "تم",
  skipped: "متخطية",
};

const field: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid rgba(250,250,247,0.16)",
  background: "#0A0A0A",
  color: "#FAFAF7",
  fontSize: 14,
  outline: "none",
};

const card: React.CSSProperties = {
  background: "#111110",
  border: "1px solid rgba(250,250,247,0.10)",
  borderRadius: 14,
  padding: 18,
};

const goldButton: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: 8,
  border: "none",
  background: "#C8A962",
  color: "#0A0A0A",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

export default function AdminProjectPanel({
  project,
  clientName,
  clientEmail,
  files,
  messages,
}: {
  project: {
    id: string;
    title: string;
    description: string;
    status: string;
    dueAt: string;
    currentStageKey: string;
    stages: StageRow[];
  };
  clientName: string;
  clientEmail: string;
  files: { id: string; name: string; kind: string; clientVisible: boolean; createdAt: string }[];
  messages: ThreadMessage[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(project.title);
  const [description, setDescription] = useState(project.description);
  const [dueAt, setDueAt] = useState(project.dueAt ? project.dueAt.slice(0, 10) : "");
  const [stages, setStages] = useState<StageRow[]>(project.stages);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function call(path: string, init?: RequestInit) {
    const res = await fetch(path, init);
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error(String(data.error ?? res.status));
    return data;
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div>
        <a href="/admin/portal" style={{ color: "#8b8578", fontSize: 13, textDecoration: "none" }}>
          ← كل المشاريع
        </a>
        <h1 style={{ color: "#FAFAF7", fontSize: 22, margin: "12px 0 6px" }}>{project.title}</h1>
        <p style={{ color: "#8b8578", fontSize: 13, margin: 0 }}>
          {clientName} · {clientEmail} · {STATUS_AR[project.status] ?? project.status}
        </p>
        {notice ? <p style={{ color: "#6fbf8b", fontSize: 13, margin: "10px 0 0" }}>{notice}</p> : null}
        {error ? <p style={{ color: "#e08a8a", fontSize: 13, margin: "10px 0 0" }}>{error}</p> : null}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          style={goldButton}
          disabled={busy === "advance"}
          onClick={async () => {
            setBusy("advance");
            setError("");
            setNotice("");
            try {
              const data = (await call(`/api/portal/admin/projects/${project.id}/advance`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ start: project.status === "draft" }),
              })) as { nextStage?: string | null; finished?: boolean };
              setNotice(
                data.finished ? "المشروع خلص بالكامل." : `المرحلة اللي بعدها: ${data.nextStage ?? "—"}`,
              );
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "فشل");
            } finally {
              setBusy("");
            }
          }}
        >
          {project.status === "draft" ? "ابدأ المشروع" : "المرحلة اللي بعدها"}
        </button>
        <a
          href={`/ar/portal/projects/${project.id}`}
          style={{
            ...goldButton,
            background: "transparent",
            border: "1px solid rgba(250,250,247,0.22)",
            color: "#FAFAF7",
            textDecoration: "none",
            display: "inline-block",
          }}
        >
          زي ما العميل شايفها
        </a>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>بيانات المشروع</h2>
        <div style={{ display: "grid", gap: 10 }}>
          <input style={field} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="عنوان المشروع" />
          <textarea
            style={{ ...field, minHeight: 80 }}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="الوصف اللي يظهر للعميل"
          />
          <input style={field} type="date" value={dueAt} onChange={(event) => setDueAt(event.target.value)} />
        </div>
        <button
          style={{ ...goldButton, marginTop: 12 }}
          disabled={busy === "save"}
          onClick={async () => {
            setBusy("save");
            setError("");
            setNotice("");
            try {
              await call(`/api/portal/admin/projects/${project.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title,
                  description,
                  dueAt: dueAt || null,
                  stages: stages.map((stage) => ({
                    key: stage.key,
                    note: stage.note,
                    clientVisible: stage.clientVisible,
                  })),
                }),
              });
              setNotice("اتحفظ.");
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "فشل");
            } finally {
              setBusy("");
            }
          }}
        >
          {busy === "save" ? "بيحفظ..." : "احفظ التعديلات"}
        </button>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>المراحل</h2>
        <div style={{ display: "grid", gap: 10 }}>
          {stages.map((stage, index) => (
            <div
              key={stage.key}
              style={{
                border: "1px solid rgba(250,250,247,0.08)",
                borderRadius: 10,
                padding: 12,
                background: stage.key === project.currentStageKey ? "rgba(200,169,98,0.06)" : "transparent",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 600 }}>
                  {index + 1}. {stage.titleAr}
                </span>
                <span style={{ fontSize: 12, color: "#8b8578" }}>{STATUS_AR[stage.status] ?? stage.status}</span>
              </div>
              <input
                style={{ ...field, marginBottom: 8 }}
                value={stage.note}
                placeholder="ملاحظة تظهر للعميل تحت المرحلة (اختياري)"
                onChange={(event) => {
                  const next = [...stages];
                  next[index] = { ...stage, note: event.target.value };
                  setStages(next);
                }}
              />
              <label style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "#cfcabd" }}>
                <input
                  type="checkbox"
                  checked={stage.clientVisible}
                  onChange={(event) => {
                    const next = [...stages];
                    next[index] = { ...stage, clientVisible: event.target.checked };
                    setStages(next);
                  }}
                />
                تظهر للعميل
              </label>
            </div>
          ))}
        </div>
        <p style={{ color: "#6a675f", fontSize: 12, margin: "10px 0 0" }}>
          عدّل الملاحظات وبعدها دوس «احفظ التعديلات» فوق.
        </p>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>الملفات</h2>
        <div style={{ display: "grid", gap: 8, marginBottom: 14 }}>
          {files.length === 0 ? (
            <p style={{ color: "#8b8578", fontSize: 14, margin: 0 }}>مفيش ملفات.</p>
          ) : (
            files.map((file) => (
              <a
                key={file.id}
                href={`/api/portal/files/${file.id}`}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  border: "1px solid rgba(250,250,247,0.08)",
                  borderRadius: 10,
                  padding: "10px 12px",
                  color: "#FAFAF7",
                  textDecoration: "none",
                  fontSize: 13,
                }}
              >
                <span>{file.name}</span>
                <span style={{ color: "#8b8578" }}>{file.kind}</span>
              </a>
            ))
          )}
        </div>
        <UploadForm projectId={project.id} isAdmin />
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>الرسائل</h2>
        <MessageThread projectId={project.id} viewerRole="admin" messages={messages} />
      </div>
    </div>
  );
}

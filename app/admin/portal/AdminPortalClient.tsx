"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface ClientRow {
  id: string;
  name: string;
  email: string;
  status: string;
  createdAt: string;
}

interface ProjectRow {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  status: string;
  currentStageKey: string;
  stageCount: number;
  doneStages: number;
}

const STATUS_AR: Record<string, string> = {
  draft: "بانتظار البدء",
  active: "شغّال",
  paused: "متوقف",
  review: "مراجعة",
  delivered: "اتسلّم",
  completed: "مكتمل",
  cancelled: "ملغي",
};

const field: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid rgba(250,250,247,0.16)",
  background: "#0A0A0A",
  color: "#FAFAF7",
  fontSize: 14,
  marginBottom: 10,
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

const ghostButton: React.CSSProperties = {
  padding: "8px 14px",
  borderRadius: 8,
  border: "1px solid rgba(250,250,247,0.22)",
  background: "transparent",
  color: "#FAFAF7",
  fontSize: 13,
  cursor: "pointer",
};

export default function AdminPortalClient({
  configured,
  clients,
  projects,
}: {
  configured: boolean;
  clients: ClientRow[];
  projects: ProjectRow[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [clientForm, setClientForm] = useState({ name: "", email: "", phone: "" });
  const [projectForm, setProjectForm] = useState({
    clientId: clients[0]?.id ?? "",
    title: "",
    serviceType: "store_design",
    description: "",
    amount: "",
  });
  const [uploadTarget, setUploadTarget] = useState(projects[0]?.id ?? "");

  async function call(path: string, init?: RequestInit) {
    const res = await fetch(path, init);
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error(String(data.error ?? res.status));
    return data;
  }

  if (!configured) {
    return (
      <div style={{ ...card, borderColor: "#5a4a2a" }}>
        <h1 style={{ fontSize: 18, margin: "0 0 8px" }}>التخزين مش متظبط</h1>
        <p style={{ color: "#cfcabd", fontSize: 14, margin: 0 }}>
          ضيف UPSTASH_REDIS_REST_URL و UPSTASH_REDIS_REST_TOKEN في متغيرات Vercel، وبعدها الصفحة دي هتشتغل.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div>
        <h1 style={{ fontSize: 22, margin: "0 0 6px" }}>لوحة العملاء</h1>
        <p style={{ color: "#8b8578", fontSize: 13, margin: 0 }}>
          {clients.length} عميل · {projects.length} مشروع
        </p>
      </div>

      {notice ? <div style={{ color: "#6fbf8b", fontSize: 13 }}>{notice}</div> : null}
      {error ? <div style={{ color: "#e08a8a", fontSize: 13 }}>{error}</div> : null}
      {inviteUrl ? (
        <div style={{ ...card, borderColor: "rgba(200,169,98,0.4)" }}>
          <div style={{ fontSize: 13, color: "#8b8578", marginBottom: 8 }}>
            رابط تفعيل العميل (ابعتهوله بنفسك، صالح 7 أيام):
          </div>
          <code style={{ fontSize: 12, color: "#C8A962", wordBreak: "break-all" }}>{inviteUrl}</code>
          <div style={{ marginTop: 10 }}>
            <button style={ghostButton} onClick={() => navigator.clipboard.writeText(inviteUrl)}>
              انسخ
            </button>
          </div>
        </div>
      ) : null}

      <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
        <div style={card}>
          <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>عميل جديد</h2>
          <input
            style={field}
            placeholder="الاسم"
            value={clientForm.name}
            onChange={(event) => setClientForm({ ...clientForm, name: event.target.value })}
          />
          <input
            style={field}
            placeholder="الإيميل"
            type="email"
            value={clientForm.email}
            onChange={(event) => setClientForm({ ...clientForm, email: event.target.value })}
          />
          <input
            style={field}
            placeholder="رقم الجوال (اختياري)"
            value={clientForm.phone}
            onChange={(event) => setClientForm({ ...clientForm, phone: event.target.value })}
          />
          <button
            style={goldButton}
            disabled={busy === "client"}
            onClick={async () => {
              setBusy("client");
              setError("");
              setNotice("");
              setInviteUrl("");
              try {
                const data = (await call("/api/portal/admin/clients", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(clientForm),
                })) as { inviteUrl?: string };
                setInviteUrl(String(data.inviteUrl ?? ""));
                setNotice("العميل اتضاف، ابعتله رابط التفعيل.");
                setClientForm({ name: "", email: "", phone: "" });
                router.refresh();
              } catch (err) {
                setError(err instanceof Error ? err.message : "فشل");
              } finally {
                setBusy("");
              }
            }}
          >
            {busy === "client" ? "بيضيف..." : "أضف عميل"}
          </button>
        </div>

        <div style={card}>
          <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>مشروع جديد</h2>
          <select
            style={field}
            value={projectForm.clientId}
            onChange={(event) => setProjectForm({ ...projectForm, clientId: event.target.value })}
          >
            {clients.length === 0 ? <option value="">مفيش عملاء</option> : null}
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} — {client.email}
              </option>
            ))}
          </select>
          <input
            style={field}
            placeholder="عنوان المشروع"
            value={projectForm.title}
            onChange={(event) => setProjectForm({ ...projectForm, title: event.target.value })}
          />
          <select
            style={field}
            value={projectForm.serviceType}
            onChange={(event) => setProjectForm({ ...projectForm, serviceType: event.target.value })}
          >
            <option value="store_design">تصميم متجر</option>
            <option value="website">موقع</option>
            <option value="seo">SEO</option>
            <option value="marketing">تسويق</option>
            <option value="theme">ثيم</option>
            <option value="other">أخرى</option>
          </select>
          <input
            style={field}
            placeholder="السعر (اختياري)"
            value={projectForm.amount}
            onChange={(event) => setProjectForm({ ...projectForm, amount: event.target.value })}
          />
          <textarea
            style={{ ...field, minHeight: 70 }}
            placeholder="وصف قصير يظهر للعميل"
            value={projectForm.description}
            onChange={(event) => setProjectForm({ ...projectForm, description: event.target.value })}
          />
          <button
            style={goldButton}
            disabled={busy === "project" || !projectForm.clientId}
            onClick={async () => {
              setBusy("project");
              setError("");
              setNotice("");
              try {
                await call("/api/portal/admin/projects", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    clientId: projectForm.clientId,
                    title: projectForm.title,
                    serviceType: projectForm.serviceType,
                    description: projectForm.description,
                    amount: projectForm.amount ? Number(projectForm.amount) : undefined,
                  }),
                });
                setNotice("المشروع اتعمل.");
                setProjectForm({ ...projectForm, title: "", description: "", amount: "" });
                router.refresh();
              } catch (err) {
                setError(err instanceof Error ? err.message : "فشل");
              } finally {
                setBusy("");
              }
            }}
          >
            {busy === "project" ? "بيعمل..." : "أضف مشروع"}
          </button>
        </div>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>المشاريع</h2>
        <div style={{ display: "grid", gap: 8 }}>
          {projects.length === 0 ? (
            <p style={{ color: "#8b8578", fontSize: 14, margin: 0 }}>مفيش مشاريع لسه.</p>
          ) : (
            projects.map((project) => (
              <div
                key={project.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  alignItems: "center",
                  justifyContent: "space-between",
                  border: "1px solid rgba(250,250,247,0.08)",
                  borderRadius: 10,
                  padding: "12px 14px",
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{project.title}</div>
                  <div style={{ fontSize: 12, color: "#8b8578" }}>
                    {project.clientName} · {STATUS_AR[project.status] ?? project.status} ·{" "}
                    {project.doneStages}/{project.stageCount} مراحل
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <a
                    href={`/ar/portal/projects/${project.id}`}
                    style={{ ...ghostButton, textDecoration: "none", display: "inline-block" }}
                  >
                    عرض
                  </a>
                  <button
                    style={goldButton}
                    disabled={busy === project.id}
                    onClick={async () => {
                      setBusy(project.id);
                      setError("");
                      setNotice("");
                      try {
                        const data = (await call(`/api/portal/admin/projects/${project.id}/advance`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ start: project.status === "draft" }),
                        })) as { nextStage?: string | null; finished?: boolean };
                        setNotice(
                          data.finished
                            ? "المشروع خلص بالكامل."
                            : `المرحلة اللي بعدها: ${data.nextStage ?? "—"}`,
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
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>رفع ملف لمشروع</h2>
        <select style={field} value={uploadTarget} onChange={(event) => setUploadTarget(event.target.value)}>
          {projects.length === 0 ? <option value="">مفيش مشاريع</option> : null}
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.title} — {project.clientName}
            </option>
          ))}
        </select>
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const fileInput = form.elements.namedItem("file") as HTMLInputElement | null;
            const file = fileInput?.files?.[0];
            if (!file || !uploadTarget) return;
            setBusy("upload");
            setError("");
            setNotice("");
            const body = new FormData();
            body.append("file", file);
            body.append("projectId", uploadTarget);
            body.append("kind", "deliverable");
            try {
              await call("/api/portal/files", { method: "POST", body });
              setNotice("الملف اترفع.");
              form.reset();
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "فشل");
            } finally {
              setBusy("");
            }
          }}
        >
          <input name="file" type="file" style={{ ...field, paddingTop: 8 }} />
          <button style={goldButton} disabled={busy === "upload"}>
            {busy === "upload" ? "بيرفع..." : "ارفع"}
          </button>
        </form>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 10px" }}>ترحيل بيانات اللوحة القديمة</h2>
        <p style={{ color: "#8b8578", fontSize: 13, margin: "0 0 12px" }}>
          بينقل عملاء وأوردرات اللوحة القديمة للنظام الجديد. آمن إنك تدوسه أكتر من مرة، بيتخطى المترحّل.
        </p>
        <button
          style={ghostButton}
          disabled={busy === "migrate"}
          onClick={async () => {
            setBusy("migrate");
            setError("");
            setNotice("");
            try {
              const data = (await call("/api/portal/admin/migrate", { method: "POST" })) as {
                result?: { usersCreated: number; projectsCreated: number; filesCreated: number };
              };
              setNotice(
                `اترحّل: ${data.result?.usersCreated ?? 0} عميل، ${data.result?.projectsCreated ?? 0} مشروع، ${data.result?.filesCreated ?? 0} ملف.`,
              );
              router.refresh();
            } catch (err) {
              setError(err instanceof Error ? err.message : "فشل");
            } finally {
              setBusy("");
            }
          }}
        >
          {busy === "migrate" ? "بيترحّل..." : "شغّل الترحيل"}
        </button>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 14px" }}>العملاء</h2>
        <div style={{ display: "grid", gap: 8 }}>
          {clients.length === 0 ? (
            <p style={{ color: "#8b8578", fontSize: 14, margin: 0 }}>مفيش عملاء لسه.</p>
          ) : (
            clients.map((client) => (
              <div
                key={client.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  border: "1px solid rgba(250,250,247,0.08)",
                  borderRadius: 10,
                  padding: "10px 14px",
                  fontSize: 13,
                }}
              >
                <span>{client.name}</span>
                <span style={{ color: "#8b8578" }}>{client.email}</span>
                <span style={{ color: client.status === "active" ? "#6fbf8b" : "#C8A962" }}>
                  {client.status === "active" ? "مفعّل" : "بانتظار التفعيل"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

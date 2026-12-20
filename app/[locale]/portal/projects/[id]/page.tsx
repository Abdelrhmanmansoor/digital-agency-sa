import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { files as fileStore, messages as messageStore, projects } from "@/lib/portal/store";
import { progressPercent, projectStatus, stageStatus } from "@/lib/portal/labels";
import { visibleStages } from "@/lib/portal/stages";
import MessageThread from "@/components/portal/MessageThread";
import UploadForm from "./UploadForm";

export const metadata = { robots: { index: false, follow: false } };

const KIND_LABELS: Record<string, string> = {
  requirement: "متطلبات",
  deliverable: "تسليم",
  reference: "مرجع",
  invoice: "فاتورة",
  other: "ملف",
};

function formatDate(value: string | undefined, locale: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const actor = await requireActor();
  if (!actor) redirect(`/${locale}/portal/login`);

  if (!kvConfigured()) {
    return <p style={{ color: "#cfcabd" }}>قاعدة البيانات لسه مش متوصلة.</p>;
  }

  const project = await projects.byId(id);
  if (!project) notFound();
  if (actor.role === "client" && project.clientId !== actor.sub) notFound();

  const projectFiles = (await fileStore.listByProject(project.id)).filter(
    (file) => actor.role === "admin" || file.clientVisible,
  );
  const thread = await messageStore.listByProject(project.id);
  const stages = visibleStages(project.stages);
  const status = projectStatus(project.status, locale);
  const percent = progressPercent(stages);

  return (
    <div>
      <Link
        href={`/${locale}/portal`}
        style={{
          color: "#8b8578",
          fontSize: 13,
          textDecoration: "none",
          display: "inline-block",
          marginBottom: 18,
        }}
      >
        ← كل المشاريع
      </Link>

      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <h1 style={{ color: "#FAFAF7", fontSize: 24, margin: "0 0 8px" }}>{project.title}</h1>
          <p style={{ color: "#8b8578", fontSize: 13, margin: 0 }}>
            بدأ {formatDate(project.startedAt, locale)}
            {project.dueAt ? ` · التسليم المتوقع ${formatDate(project.dueAt, locale)}` : ""}
          </p>
        </div>
        <span
          style={{
            fontSize: 12,
            padding: "6px 12px",
            borderRadius: 999,
            border: `1px solid ${status.tone}`,
            color: status.tone,
            whiteSpace: "nowrap",
          }}
        >
          {status.label}
        </span>
      </div>

      <div style={{ marginTop: 18, height: 6, borderRadius: 999, background: "rgba(250,250,247,0.10)" }}>
        <div style={{ width: `${percent}%`, height: "100%", borderRadius: 999, background: "#C8A962" }} />
      </div>
      <div style={{ marginTop: 8, fontSize: 12, color: "#8b8578" }}>{percent}% خلص</div>

      {project.description ? (
        <p style={{ marginTop: 22, color: "#cfcabd", fontSize: 14, lineHeight: 1.9 }}>{project.description}</p>
      ) : null}

      <h2 style={{ fontSize: 17, margin: "30px 0 14px" }}>المراحل</h2>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
        {stages.map((stage) => {
          const tone =
            stage.status === "done"
              ? "#6fbf8b"
              : stage.status === "active"
                ? "#C8A962"
                : "rgba(250,250,247,0.22)";
          return (
            <li
              key={stage.key}
              style={{
                display: "flex",
                gap: 14,
                alignItems: "flex-start",
                background: stage.status === "active" ? "rgba(200,169,98,0.08)" : "#111110",
                border: `1px solid ${
                  stage.status === "active" ? "rgba(200,169,98,0.35)" : "rgba(250,250,247,0.08)"
                }`,
                borderRadius: 12,
                padding: "14px 16px",
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  background: tone,
                  marginTop: 7,
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                  <span style={{ fontSize: 15, fontWeight: stage.status === "active" ? 700 : 500 }}>
                    {locale === "ar" ? stage.titleAr : stage.titleEn}
                  </span>
                  <span style={{ fontSize: 12, color: tone }}>{stageStatus(stage.status, locale)}</span>
                </div>
                {stage.note ? (
                  <p style={{ margin: "6px 0 0", fontSize: 13, color: "#8b8578" }}>{stage.note}</p>
                ) : null}
                {stage.completedAt ? (
                  <p style={{ margin: "6px 0 0", fontSize: 12, color: "#6a675f" }}>
                    خلصت {formatDate(stage.completedAt, locale)}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

      <h2 style={{ fontSize: 17, margin: "32px 0 14px" }}>الملفات</h2>
      <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
        {projectFiles.length === 0 ? (
          <p style={{ color: "#8b8578", fontSize: 14, margin: 0 }}>لسه مفيش ملفات.</p>
        ) : (
          projectFiles.map((file) => (
            <a
              key={file.id}
              href={`/api/portal/files/${file.id}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                alignItems: "center",
                background: "#111110",
                border: "1px solid rgba(250,250,247,0.08)",
                borderRadius: 10,
                padding: "12px 14px",
                color: "#FAFAF7",
                textDecoration: "none",
                fontSize: 14,
              }}
            >
              <span>{file.name}</span>
              <span style={{ fontSize: 12, color: "#8b8578" }}>
                {KIND_LABELS[file.kind] ?? "ملف"} · {formatDate(file.createdAt, locale)}
              </span>
            </a>
          ))
        )}
      </div>

      <UploadForm projectId={project.id} isAdmin={actor.role === "admin"} />

      <h2 style={{ fontSize: 17, margin: "32px 0 14px" }}>الرسائل</h2>
      <MessageThread
        projectId={project.id}
        viewerRole={actor.role === "admin" ? "admin" : "client"}
        locale={locale}
        messages={thread.map((message) => ({
          id: message.id,
          authorRole: message.authorRole,
          authorName: message.authorName,
          body: message.body,
          createdAt: message.createdAt,
        }))}
      />
    </div>
  );
}

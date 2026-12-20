import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { files as fileStore, messages as messageStore, projects, users } from "@/lib/portal/store";
import AdminProjectPanel from "./AdminProjectPanel";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/admin");
  if (!kvConfigured()) {
    return (
      <div style={{ background: "#1a1410", border: "1px solid #5a4a2a", borderRadius: 12, padding: 20 }}>
        <h1 style={{ color: "#FAFAF7", fontSize: 18, margin: "0 0 8px" }}>التخزين مش متظبط</h1>
        <p style={{ color: "#cfcabd", fontSize: 14, margin: 0 }}>
          ضيف متغيّرات Upstash في Cloudflare وبعدها الصفحة دي هتشتغل.
        </p>
      </div>
    );
  }

  const { id } = await params;
  const project = await projects.byId(id);
  if (!project) notFound();

  const client = await users.byId(project.clientId);
  const projectFiles = await fileStore.listByProject(project.id);
  const thread = await messageStore.listByProject(project.id);

  return (
    <AdminProjectPanel
      project={{
        id: project.id,
        title: project.title,
        description: project.description,
        status: project.status,
        dueAt: project.dueAt ?? "",
        currentStageKey: project.currentStageKey,
        stages: project.stages.map((stage) => ({
          key: stage.key,
          titleAr: stage.titleAr,
          status: stage.status,
          note: stage.note ?? "",
          clientVisible: stage.clientVisible,
        })),
      }}
      clientName={client?.name ?? ""}
      clientEmail={client?.email ?? ""}
      files={projectFiles.map((file) => ({
        id: file.id,
        name: file.name,
        kind: file.kind,
        clientVisible: file.clientVisible,
        createdAt: file.createdAt,
      }))}
      messages={thread.map((message) => ({
        id: message.id,
        authorRole: message.authorRole,
        authorName: message.authorName,
        body: message.body,
        createdAt: message.createdAt,
      }))}
    />
  );
}

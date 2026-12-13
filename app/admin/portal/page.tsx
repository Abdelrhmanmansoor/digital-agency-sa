import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { projects as projectStore, users } from "@/lib/portal/store";
import AdminPortalClient from "./AdminPortalClient";

export const metadata = { robots: { index: false, follow: false } };

export default async function AdminPortalPage() {
  const session = await getSession();
  if (!session) redirect("/admin");

  const configured = kvConfigured();
  const clients = configured ? await users.listAll() : [];
  const allProjects = configured ? await projectStore.listAll() : [];
  const clientNames = new Map(clients.map((client) => [client.id, client.name]));

  return (
    <AdminPortalClient
      configured={configured}
      clients={clients.map((client) => ({
        id: client.id,
        name: client.name,
        email: client.email,
        status: client.status,
        createdAt: client.createdAt,
      }))}
      projects={allProjects.map((project) => ({
        id: project.id,
        title: project.title,
        clientId: project.clientId,
        clientName: clientNames.get(project.clientId) ?? "",
        status: project.status,
        currentStageKey: project.currentStageKey,
        stageCount: project.stages.length,
        doneStages: project.stages.filter((stage) => stage.status === "done").length,
      }))}
    />
  );
}

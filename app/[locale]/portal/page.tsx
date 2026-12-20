import Link from "next/link";
import { redirect } from "next/navigation";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { projects } from "@/lib/portal/store";
import { progressPercent, projectStatus } from "@/lib/portal/labels";
import { visibleStages } from "@/lib/portal/stages";

export const metadata = { robots: { index: false, follow: false } };

export default async function PortalHome({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const actor = await requireActor();
  if (!actor) redirect(`/${locale}/portal/login`);
  if (actor.role === "admin") redirect("/admin/portal");

  if (!kvConfigured()) {
    return (
      <div style={{ background: "#1a1410", border: "1px solid #5a4a2a", borderRadius: 12, padding: 20 }}>
        <h1 style={{ color: "#FAFAF7", fontSize: 18, margin: "0 0 8px" }}>النظام لسه مش متظبط</h1>
        <p style={{ color: "#cfcabd", fontSize: 14, margin: 0 }}>
          قاعدة البيانات لسه مش متوصلة. كلّم سليمان وأنا أظبطها.
        </p>
      </div>
    );
  }

  const myProjects = await projects.listByClient(actor.sub);

  return (
    <div>
      <h1 style={{ color: "#FAFAF7", fontSize: 24, margin: "0 0 6px" }}>أهلاً {actor.name || actor.email}</h1>
      <p style={{ color: "#8b8578", fontSize: 14, margin: "0 0 26px" }}>
        {myProjects.length === 0
          ? "لسه مفيش مشاريع على حسابك."
          : `عندك ${myProjects.length} مشروع، وتقدر تتابع كل خطوة من هنا.`}
      </p>

      <div style={{ display: "grid", gap: 14 }}>
        {myProjects.map((project) => {
          const status = projectStatus(project.status, locale);
          const stages = visibleStages(project.stages);
          const percent = progressPercent(stages);
          const current = stages.find((stage) => stage.key === project.currentStageKey) ?? stages[0];
          return (
            <Link
              key={project.id}
              href={`/${locale}/portal/projects/${project.id}`}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div
                style={{
                  background: "#111110",
                  border: "1px solid rgba(250,250,247,0.10)",
                  borderRadius: 14,
                  padding: "20px 20px 18px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>{project.title}</div>
                    <div style={{ fontSize: 13, color: "#8b8578" }}>
                      {current ? `المرحلة الحالية: ${locale === "ar" ? current.titleAr : current.titleEn}` : "—"}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      padding: "5px 11px",
                      borderRadius: 999,
                      border: `1px solid ${status.tone}`,
                      color: status.tone,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {status.label}
                  </span>
                </div>
                <div style={{ marginTop: 16, height: 6, borderRadius: 999, background: "rgba(250,250,247,0.10)" }}>
                  <div
                    style={{
                      width: `${percent}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: "#C8A962",
                      transition: "width .3s ease",
                    }}
                  />
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: "#8b8578" }}>{percent}% خلص</div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

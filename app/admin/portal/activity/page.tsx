import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { activity, emailEvents, users } from "@/lib/portal/store";

export const metadata = { robots: { index: false, follow: false } };

const STATUS_COLOR: Record<string, string> = {
  sent: "#6fbf8b",
  queued: "#C8A962",
  skipped: "#8b8578",
  failed: "#e08a8a",
};

function formatTime(value: string | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("ar-EG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function AdminActivityPage() {
  const session = await getSession();
  if (!session) redirect("/admin");
  if (!kvConfigured()) return <p style={{ color: "#cfcabd" }}>التخزين مش متظبط.</p>;

  const [events, entries, clients] = await Promise.all([
    emailEvents.listQueue(),
    activity.recent(60),
    users.listAll(),
  ]);
  const nameById = new Map(clients.map((client) => [client.id, client.name]));

  const card: React.CSSProperties = {
    background: "#111110",
    border: "1px solid rgba(250,250,247,0.10)",
    borderRadius: 14,
    padding: 18,
  };
  const row: React.CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "space-between",
    borderBottom: "1px solid rgba(250,250,247,0.06)",
    padding: "9px 0",
    fontSize: 13,
  };

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div>
        <a href="/admin/portal" style={{ color: "#8b8578", fontSize: 13, textDecoration: "none" }}>
          ← لوحة العملاء
        </a>
        <h1 style={{ color: "#FAFAF7", fontSize: 22, margin: "12px 0 6px" }}>النشاط والإيميلات</h1>
        <p style={{ color: "#8b8578", fontSize: 13, margin: 0 }}>
          كل حدث بريدي اتسجل، وكل حركة على الحسابات. الإرسال مقفول لحد ما تفعّله.
        </p>
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 10px" }}>أحداث الإيميل ({events.length})</h2>
        {events.length === 0 ? (
          <p style={{ color: "#8b8578", fontSize: 14, margin: 0 }}>مفيش أحداث لسه.</p>
        ) : (
          <div>
            {events.slice(0, 40).map((event) => (
              <div key={event.id} style={row}>
                <span style={{ minWidth: 150 }}>{event.type}</span>
                <span style={{ color: "#8b8578", flex: 1 }}>
                  {nameById.get(event.clientId) ?? event.clientId}
                </span>
                <span style={{ color: "#8b8578" }}>{event.recipient}</span>
                <span style={{ color: STATUS_COLOR[event.status] ?? "#FAFAF7" }}>
                  {event.status}
                  {event.error ? ` — ${event.error}` : ""}
                </span>
                <span style={{ color: "#6a675f", minWidth: 110, textAlign: "left" }}>
                  {formatTime(event.sentAt ?? event.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={card}>
        <h2 style={{ fontSize: 16, margin: "0 0 10px" }}>آخر الحركات ({entries.length})</h2>
        {entries.length === 0 ? (
          <p style={{ color: "#8b8578", fontSize: 14, margin: 0 }}>مفيش نشاط لسه.</p>
        ) : (
          <div>
            {entries.map((entry) => (
              <div key={entry.id} style={row}>
                <span style={{ minWidth: 170 }}>{entry.action}</span>
                <span style={{ color: "#8b8578", flex: 1 }}>{entry.actorName}</span>
                <span style={{ color: "#8b8578" }}>{entry.entityType}</span>
                <span style={{ color: "#6a675f", minWidth: 110, textAlign: "left" }}>
                  {formatTime(entry.at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

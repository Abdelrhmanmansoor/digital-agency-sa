import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import InvoiceView from "@/components/portal/InvoiceView";
import { requireActor } from "@/lib/portal/auth";
import { kvConfigured } from "@/lib/portal/kv";
import { invoices, users } from "@/lib/portal/store";

export const metadata = { robots: { index: false, follow: false } };

export default async function InvoicePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const actor = await requireActor();
  if (!actor) redirect(`/${locale}/portal/login`);
  if (!kvConfigured()) return <p style={{ color: "#cfcabd" }}>قاعدة البيانات لسه مش متوصلة.</p>;

  const invoice = await invoices.byId(id);
  if (!invoice) notFound();
  if (actor.role === "client" && invoice.clientId !== actor.sub) notFound();

  const client = await users.byId(invoice.clientId);

  return (
    <div>
      <Link
        href={`/${locale}/portal/invoices`}
        style={{
          color: "#8b8578",
          fontSize: 13,
          textDecoration: "none",
          display: "inline-block",
          marginBottom: 18,
        }}
      >
        ← كل الفواتير
      </Link>
      <InvoiceView
        invoice={invoice}
        clientName={client?.name ?? ""}
        clientEmail={client?.email ?? ""}
        locale={locale}
      />
      {invoice.publicToken ? (
        <p style={{ textAlign: "center", color: "#8b8578", fontSize: 12, marginTop: 18 }}>
          رابط الفاتورة للمشاركة: <code style={{ color: "#C8A962" }}>/invoice/{invoice.publicToken}</code>
        </p>
      ) : null}
    </div>
  );
}

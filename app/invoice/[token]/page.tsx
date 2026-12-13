import { notFound } from "next/navigation";
import InvoiceView from "@/components/portal/InvoiceView";
import { kvConfigured } from "@/lib/portal/kv";
import { invoices, users } from "@/lib/portal/store";

export const metadata = { robots: { index: false, follow: false } };

/* Public invoice link the client receives by email or WhatsApp. Lives outside
   the locale tree on purpose: /invoice/<token>, no language prefix, no login. */
export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  if (!kvConfigured()) {
    return (
      <main style={{ background: "#f5f3ee", minHeight: "100vh", padding: "40px 16px" }}>
        <p style={{ textAlign: "center", color: "#6a675f" }}>الفاتورة مش متاحة دلوقتي.</p>
      </main>
    );
  }

  const invoice = await invoices.byPublicToken(token);
  if (!invoice) notFound();

  const client = await users.byId(invoice.clientId);

  return (
    <main style={{ background: "#f5f3ee", minHeight: "100vh", padding: "40px 16px" }}>
      <InvoiceView
        invoice={invoice}
        clientName={client?.name ?? ""}
        clientEmail={client?.email ?? ""}
        locale="ar"
      />
    </main>
  );
}

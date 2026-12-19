import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { invoicesDB } from "@/lib/db";
import { Desk } from "@/components/admin/Desk";
import InvoiceEditor from "@/components/admin/InvoiceEditor";

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const { id } = await params;
  const invoice = await invoicesDB.getById(id);
  if (!invoice) notFound();
  return (
    <Desk active="/admin/invoices" section="الفواتير" title="تعديل الفاتورة" subtitle={`${invoice.number} · ${invoice.clientName}`}>
      <InvoiceEditor initial={invoice} />
    </Desk>
  );
}

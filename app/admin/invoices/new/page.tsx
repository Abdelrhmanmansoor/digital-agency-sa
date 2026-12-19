import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { invoicesDB } from "@/lib/db";
import { Desk } from "@/components/admin/Desk";
import InvoiceEditor, { type PaymentDraft } from "@/components/admin/InvoiceEditor";

/* آخر حساب دفع استُخدم يُقترح على الفاتورة الجديدة، فلا يُعاد كتابة الآيبان
   في كل مرة. لا يُنسخ شيء غير الحساب. */
async function lastPayment(): Promise<PaymentDraft | undefined> {
  try {
    const invoices = await invoicesDB.getAll();
    const sorted = [...invoices].sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    for (const invoice of sorted) {
      const option = (invoice.paymentOptions ?? []).find((o) => o.enabled && (o.iban || o.accountNumber || o.bankName));
      if (option) {
        return {
          bankName: option.bankName ?? "",
          accountHolder: option.accountHolder ?? "",
          iban: option.iban ?? option.accountNumber ?? "",
          instructions: option.instructions ?? "",
        };
      }
      if (invoice.iban || invoice.bankName) {
        return { bankName: invoice.bankName ?? "", accountHolder: invoice.accountHolder ?? "", iban: invoice.iban ?? "", instructions: "" };
      }
    }
  } catch {
    /* لا مانع: الفاتورة تُنشأ بحساب فارغ */
  }
  return undefined;
}

export default async function NewInvoicePage() {
  if (!(await getSession())) redirect("/admin");
  const defaultPayment = await lastPayment();
  return (
    <Desk active="/admin/invoices" section="الفواتير" title="فاتورة جديدة" subtitle="الرقم يُسنَد تلقائيًا في سلسلة S عند الحفظ.">
      <InvoiceEditor defaultPayment={defaultPayment} />
    </Desk>
  );
}

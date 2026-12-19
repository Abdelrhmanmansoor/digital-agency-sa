import type { Contract, Invoice } from "@/lib/db";
import { remainingOf, round2, stateOf } from "@/lib/invoice-view";

/* ملف العميل يُبنى من الفواتير والعقود التي أدخلها هو بنفسه.
   الربط لا يحدث بالاسم أبدًا: بريد متطابق تمامًا، أو جوال متطابق تمامًا بعد
   تجريده من الرموز، وإلا يبقى السجل وحده. الاسم المتشابه ليس هوية، وسجلان
   باسم واحد قد يكونان شخصين. */
export type MatchBasis = "email" | "phone" | "single";

export interface ClientRecord {
  key: string;
  name: string;
  company?: string;
  email: string;
  phone: string;
  basis: MatchBasis;
  invoices: Invoice[];
  contracts: Contract[];
  outstanding: number;
  overdue: number;
  paid: number;
  lastActivity: string;
  nameVariants: string[];
}

function emailKey(email?: string): string | null {
  const value = (email ?? "").trim().toLowerCase();
  return value.includes("@") ? `e:${value}` : null;
}

function phoneKey(phone?: string): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  return digits.length >= 8 ? `p:${digits}` : null;
}

function keyFor(record: { id: string; clientEmail?: string; clientPhone?: string }): { key: string; basis: MatchBasis } {
  const email = emailKey(record.clientEmail);
  if (email) return { key: email, basis: "email" };
  const phone = phoneKey(record.clientPhone);
  if (phone) return { key: phone, basis: "phone" };
  return { key: `x:${record.id}`, basis: "single" };
}

function later(a: string, b: string): string {
  return (a ?? "") > (b ?? "") ? a : b;
}

export function buildClients(invoices: Invoice[], contracts: Contract[]): ClientRecord[] {
  const map = new Map<string, ClientRecord>();

  const ensure = (record: { id: string; clientName?: string; clientCompany?: string; clientEmail?: string; clientPhone?: string; createdAt?: string }) => {
    const { key, basis } = keyFor(record);
    let entry = map.get(key);
    if (!entry) {
      entry = {
        key,
        name: record.clientName || "بلا اسم",
        company: record.clientCompany || undefined,
        email: record.clientEmail || "",
        phone: record.clientPhone || "",
        basis,
        invoices: [],
        contracts: [],
        outstanding: 0,
        overdue: 0,
        paid: 0,
        lastActivity: record.createdAt || "",
        nameVariants: [],
      };
      map.set(key, entry);
    } else {
      const incoming = record.clientName || "";
      if (incoming && incoming !== entry.name && !entry.nameVariants.includes(incoming)) {
        entry.nameVariants.push(incoming);
      }
      if (!entry.company && record.clientCompany) entry.company = record.clientCompany;
      if (!entry.email && record.clientEmail) entry.email = record.clientEmail;
      if (!entry.phone && record.clientPhone) entry.phone = record.clientPhone;
    }
    entry.lastActivity = later(entry.lastActivity, record.createdAt || "");
    return entry;
  };

  for (const invoice of invoices) {
    const entry = ensure(invoice);
    entry.invoices.push(invoice);
    const state = stateOf(invoice);
    if (state === "paid") entry.paid += Number(invoice.total) || 0;
    else if (state === "sent" || state === "partial" || state === "overdue") {
      const due = remainingOf(invoice);
      entry.outstanding += due;
      if (state === "overdue") entry.overdue += due;
    }
  }

  for (const contract of contracts) {
    const entry = ensure(contract);
    entry.contracts.push(contract);
  }

  return [...map.values()]
    .map((entry) => ({
      ...entry,
      outstanding: round2(entry.outstanding),
      overdue: round2(entry.overdue),
      paid: round2(entry.paid),
    }))
    .sort((a, b) => {
      if (b.outstanding !== a.outstanding) return b.outstanding - a.outstanding;
      return (b.lastActivity || "").localeCompare(a.lastActivity || "");
    });
}

export function matchesQuery(client: ClientRecord, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [client.name, client.company, client.email, client.phone, ...client.nameVariants]
    .some((field) => (field ?? "").toLowerCase().includes(needle));
}

export function basisLabel(basis: MatchBasis): string {
  if (basis === "email") return "مطابقة بالبريد";
  if (basis === "phone") return "مطابقة بالجوال";
  return "سجل مفرد";
}

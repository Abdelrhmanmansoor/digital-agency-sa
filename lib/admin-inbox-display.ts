export type InboxLead = { id: string; name: string; email: string; phone: string; subject: string; message: string; status: 'new' | 'read' | 'replied' | 'unknown'; createdAt: string; city: string; sourcePath: string };

function text(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function safeLead(value: unknown): InboxLead | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(v.id)) return null;
  const sourcePath = text(v.sourcePath, 140);
  return { id: v.id, name: text(v.name, 100), email: text(v.email, 200), phone: text(v.phone, 40), subject: text(v.subject, 180), message: text(v.message, 5000), status: v.status === 'new' || v.status === 'replied' || v.status === 'read' ? v.status : 'unknown', createdAt: text(v.createdAt, 45), city: text(v.city, 80), sourcePath: /^\/(?:ar|en|fr)(?:\/[a-zA-Z0-9_%-]+)*\/?$/.test(sourcePath) ? sourcePath : '' };
}

export function leadContacts(phone: string, email: string) {
  // Links are built from normalized, allow-listed characters. Never linkify arbitrary lead text.
  const normalized = phone.replace(/[٠-٩۰-۹]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit) >= 0 ? String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)) : String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[\s().-]/g, '');
  const parsed = /^\+?[0-9]{8,15}$/.test(normalized) ? normalized : '';
  // Do not infer a destination from the owner's own market: local phones can be dialled as entered, but cannot open an international WhatsApp link.
  const isInternational = /^\+[1-9][0-9]{7,14}$/.test(parsed);
  const emailOK = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}$/.test(email);
  const [mailUser, mailDomain] = email.split('@');
  return { call: parsed ? `tel:${parsed}` : '', whatsApp: isInternational ? `https://wa.me/${parsed.slice(1)}` : '', email: emailOK ? `mailto:${encodeURIComponent(mailUser)}@${mailDomain}` : '' };
}

export function inboxResult(raw: unknown): { ok: boolean; leads: InboxLead[]; dropped: number } {
  if (!Array.isArray(raw)) return { ok: false, leads: [], dropped: 0 };
  const leads = raw.map(safeLead).filter((v): v is InboxLead => !!v);
  return { ok: true, leads, dropped: raw.length - leads.length };
}

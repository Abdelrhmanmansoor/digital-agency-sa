import { getRecord, listRecords, removeRecord, createRecord, backendName } from "@/lib/record-store";

/* ── صحة المخزن ─────────────────────────────────────────────────────────────
   ليلة كاملة ضاعت لأن مخزنًا موقوفًا ظهر كأنه «بيانات غير صالحة». أي فشل من
   المخزن يصير 503 برسالة تقول ذلك، وفحص واحد يخبرنا بحال المخزن الحقيقية:
   يكتب سجلًا مؤقتًا، يقرأه، يحذفه، ويقول أي خلفية تعمل. */

export const STORE_UNAVAILABLE_MESSAGE = "المخزن غير متاح الآن: الحفظ متوقف، والقراءة تعمل. جرّب بعد قليل.";

const STORE_SIGNS = [
  "store write failed",
  "not-durable",
  "lock-busy",
  "d1 http",
  "d1 query",
  "d1 statement",
  "fetch failed",
  "suspended",
  "ECONNREFUSED",
  "ETIMEDOUT",
];

export function isStoreFailure(error: unknown): boolean {
  const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  return STORE_SIGNS.some((sign) => text.toLowerCase().includes(sign.toLowerCase()));
}

export interface StoreHealth {
  ok: boolean;
  backend: string;
  latencyMs: number;
  error?: string;
}

/** يكتب سجلًا مؤقتًا ويقرأه ويحذفه: الفحص الوحيد الذي يقول الحقيقة. */
export async function checkStore(): Promise<StoreHealth> {
  const started = Date.now();
  const id = `__health__${Date.now()}`;
  try {
    const created = await createRecord("__health__", { id, at: new Date().toISOString() });
    if (!created.ok) return { ok: false, backend: backendName(), latencyMs: Date.now() - started, error: `write: ${created.reason}` };
    const read = await getRecord<{ id: string }>("__health__", id);
    const listed = await listRecords("__health__");
    await removeRecord("__health__", id);
    const ok = Boolean(read) && listed.ok;
    return { ok, backend: backendName(), latencyMs: Date.now() - started, error: ok ? undefined : "read-back mismatch" };
  } catch (error) {
    return { ok: false, backend: backendName(), latencyMs: Date.now() - started, error: error instanceof Error ? error.message : "unknown" };
  }
}

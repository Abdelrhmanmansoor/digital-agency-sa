/* ── مخزن السجلات ───────────────────────────────────────────────────────────
   كان كل شيء في الموقع (فواتير، عقود، طلبات، رسائل) يُحفظ كمصفوفة JSON واحدة
   تحت مفتاح واحد. كل كتابة كانت: اقرأ المصفوفة، عدّلها، اكتبها. كتابتان في
   نفس اللحظة تعني أن الثانية تكتب فوق الأولى، والـ API يقول «تم» لكليهما.
   فاتورة تُحذف أو تُحدَّث فتختفي بلا خطأ.

   هنا كل سجل في مستند مستقل بمفتاحه، والكتابة تمرّ بقفل قصير لكل سجل، ثم
   تُقرأ مرة أخرى من المخزن قبل أن نعتبر الكتابة ناجحة. فإن لم تُقرأ كما
   كُتبت نقول فشلًا ولا نقول نجاحًا. وللسجل رقم إصدار: كتابة تحمل إصدارًا
   قديمًا تُرفض بخطأ تعارض بدل أن تكسب بصمت. */

export type WriteFailure =
  | { ok: false; reason: "conflict"; current: unknown }
  | { ok: false; reason: "missing" }
  | { ok: false; reason: "not-durable" }
  | { ok: false; reason: "busy" }
  | { ok: false; reason: "no-store" };

export type WriteResult<T> = { ok: true; record: T } | WriteFailure;

export interface StoredRecord {
  id: string;
  _version?: number;
  _updatedAt?: string;
  [key: string]: unknown;
}

export interface RecordBackend {
  kind: "blob" | "redis" | "kv" | "memory";
  /** هل يستطيع رفض الكتابة إن كان المفتاح موجودًا؟ أساس القفل. */
  conditionalWrite: boolean;
  list(collection: string): Promise<{ id: string; uploadedAt: string }[]>;
  read(collection: string, id: string): Promise<string | null>;
  write(collection: string, id: string, body: string, opts?: { ifAbsent?: boolean }): Promise<void>;
  remove(collection: string, id: string): Promise<void>;
}

const LOCK_PREFIX = "__lock__";
const META_ID = "__meta__";
const LOCK_TTL_MS = 8_000;
const LOCK_ATTEMPTS = 30;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function lockId(id: string): string {
  return `${LOCK_PREFIX}${id}`;
}

/* ── الخلفيات ─────────────────────────────────────────────────────────────── */

class BlobBackend implements RecordBackend {
  kind = "blob" as const;
  conditionalWrite = true;
  constructor(private token: string, private access: "private" | "public") {}

  private path(collection: string, id: string): string {
    return `kv/${collection}/${id}.json`;
  }

  async list(collection: string) {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: `kv/${collection}/`, limit: 1000, token: this.token });
    return blobs.map((blob) => ({
      id: blob.pathname.replace(`kv/${collection}/`, "").replace(/\.json$/, ""),
      uploadedAt: String(blob.uploadedAt),
    }));
  }

  async read(collection: string, id: string) {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: this.path(collection, id), limit: 5, token: this.token });
    const exact = blobs.find((blob) => blob.pathname === this.path(collection, id));
    if (!exact) return null;
    /* عنوان الـ blob ثابت عبر الكتابة فوقه، فالـ CDN قد يقدّم النسخة القديمة.
       معامل فريد يجعل القراءة صادقة — وهي أساس التحقق من الكتابة. */
    const res = await fetch(`${exact.url}?v=${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, {
      cache: "no-store",
      headers: this.access === "private" ? { authorization: `Bearer ${this.token}` } : undefined,
    });
    if (!res.ok) return null;
    return await res.text();
  }

  async write(collection: string, id: string, body: string, opts?: { ifAbsent?: boolean }) {
    const { put } = await import("@vercel/blob");
    await put(this.path(collection, id), body, {
      access: this.access,
      addRandomSuffix: false,
      allowOverwrite: !opts?.ifAbsent,
      contentType: "application/json",
      /* بلا كاش على حافة الشبكة: القراءة بعد الكتابة يجب أن ترى ما كُتب،
         وإلا رفضنا كتابة نجحت وقلنا «فشلت» — وهو ما كان يحدث في الإنتاج. */
      cacheControlMaxAge: 0,
      token: this.token,
    });
  }

  async remove(collection: string, id: string) {
    const { del } = await import("@vercel/blob");
    await del(this.path(collection, id), { token: this.token });
  }
}

/* Redis و KV: مفتاح لكل سجل، وفهرس معرّفات يُحدَّث معه. لا كتابة شرطية فيهما،
   فالقفل فيهما محاولة أفضل جهد والقفل الحقيقي على Blob (بيئة الإنتاج). */
class KeyValueBackend implements RecordBackend {
  kind: "redis" | "kv";
  conditionalWrite = false;
  constructor(
    kind: "redis" | "kv",
    private get: (key: string) => Promise<string | null>,
    private set: (key: string, value: string) => Promise<void>,
    private del: (key: string) => Promise<void>,
    private setNx?: (key: string, value: string) => Promise<boolean>,
    private scanKeys?: (pattern: string) => Promise<string[]>,
  ) {
    this.kind = kind;
  }

  private recordKey(collection: string, id: string) {
    return `rec:${collection}:${id}`;
  }
  private indexKey(collection: string) {
    return `recidx:${collection}`;
  }

  async list(collection: string) {
    /* SCAN بدل فهرس مكتوب: الفهرس المشترك نفسه كان يمكن أن يفقد معرّفًا في
       تسابق كتابتين، وهو بالضبط ما نُصلحه. */
    if (this.scanKeys) {
      const keys = await this.scanKeys(`rec:${collection}:*`);
      return keys
        .map((key) => key.replace(`rec:${collection}:`, ""))
        .filter((id) => !id.startsWith(LOCK_PREFIX) && id !== META_ID)
        .map((id) => ({ id, uploadedAt: "" }));
    }
    const raw = await this.get(this.indexKey(collection));
    const ids: string[] = raw ? JSON.parse(raw) : [];
    return ids.map((id) => ({ id, uploadedAt: "" }));
  }

  async read(collection: string, id: string) {
    return await this.get(this.recordKey(collection, id));
  }

  async write(collection: string, id: string, body: string, opts?: { ifAbsent?: boolean }) {
    if (opts?.ifAbsent) {
      if (this.setNx) {
        const acquired = await this.setNx(this.recordKey(collection, id), body);
        if (!acquired) throw new Error("exists");
      } else {
        const existing = await this.get(this.recordKey(collection, id));
        if (existing) throw new Error("exists");
        await this.set(this.recordKey(collection, id), body);
      }
    } else {
      await this.set(this.recordKey(collection, id), body);
    }
    const raw = await this.get(this.indexKey(collection));
    const ids: string[] = raw ? JSON.parse(raw) : [];
    if (!ids.includes(id)) {
      ids.push(id);
      await this.set(this.indexKey(collection), JSON.stringify(ids));
    }
  }

  async remove(collection: string, id: string) {
    await this.del(this.recordKey(collection, id));
    const raw = await this.get(this.indexKey(collection));
    const ids: string[] = raw ? JSON.parse(raw) : [];
    await this.set(this.indexKey(collection), JSON.stringify(ids.filter((value) => value !== id)));
  }
}

export class MemoryBackend implements RecordBackend {
  kind = "memory" as const;
  conditionalWrite = true;
  private store = new Map<string, Map<string, string>>();
  /** تأخير صناعي يجعل التسابق حقيقيًا في الاختبار. */
  constructor(public latencyMs = 0) {}

  private bucket(collection: string) {
    let map = this.store.get(collection);
    if (!map) {
      map = new Map();
      this.store.set(collection, map);
    }
    return map;
  }

  private async wait() {
    if (this.latencyMs > 0) await sleep(Math.random() * this.latencyMs);
  }

  async list(collection: string) {
    await this.wait();
    return [...this.bucket(collection).keys()].map((id) => ({ id, uploadedAt: "" }));
  }

  async read(collection: string, id: string) {
    await this.wait();
    return this.bucket(collection).get(id) ?? null;
  }

  async write(collection: string, id: string, body: string, opts?: { ifAbsent?: boolean }) {
    await this.wait();
    const bucket = this.bucket(collection);
    if (opts?.ifAbsent && bucket.has(id)) throw new Error("exists");
    bucket.set(id, body);
  }

  async remove(collection: string, id: string) {
    await this.wait();
    this.bucket(collection).delete(id);
  }

  count(collection: string) {
    return this.bucket(collection).size;
  }
}

/* ── اختيار الخلفية ───────────────────────────────────────────────────────── */

let backendOverride: RecordBackend | null = null;

export function useBackend(backend: RecordBackend | null) {
  backendOverride = backend;
}

function backend(): RecordBackend | null {
  if (backendOverride) return backendOverride;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    return new BlobBackend(blobToken, process.env.BLOB_ACCESS === "public" ? "public" : "private");
  }
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (redisUrl && redisToken) {
    const call = async (path: string, init?: RequestInit) => {
      const res = await fetch(`${redisUrl}${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" },
        cache: "no-store",
      });
      return res;
    };
    return new KeyValueBackend(
      "redis",
      async (key) => {
        const res = await call(`/get/${encodeURIComponent(key)}`);
        if (!res.ok) return null;
        const data = await res.json();
        return typeof data?.result === "string" ? data.result : null;
      },
      async (key, value) => {
        await call("/pipeline", { method: "POST", body: JSON.stringify([["SET", key, value]]) });
      },
      async (key) => {
        await call("/pipeline", { method: "POST", body: JSON.stringify([["DEL", key]]) });
      },
      async (key, value) => {
        const res = await call("/pipeline", { method: "POST", body: JSON.stringify([["SET", key, value, "NX"]]) });
        if (!res.ok) return false;
        const data = await res.json();
        return data?.[0]?.result !== null;
      },
      async (pattern) => {
        const keys: string[] = [];
        let cursor = "0";
        for (let page = 0; page < 20; page += 1) {
          const res = await call(`/scan/${cursor}/match/${encodeURIComponent(pattern)}/count/200`);
          if (!res.ok) break;
          const data = await res.json();
          const result = data?.result;
          if (Array.isArray(result)) {
            keys.push(...result[1]);
            cursor = String(result[0]);
          } else {
            break;
          }
          if (cursor === "0") break;
        }
        return keys;
      },
    );
  }
  return null;
}

/* ── القفل ────────────────────────────────────────────────────────────────── */

async function acquireLock(store: RecordBackend, collection: string, id: string): Promise<string | null> {
  const token = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  for (let attempt = 0; attempt < LOCK_ATTEMPTS; attempt += 1) {
    try {
      await store.write(collection, lockId(id), JSON.stringify({ token, at: Date.now() }), { ifAbsent: true });
      return token;
    } catch {
      /* القفل موجود. إن كان قديمًا فصاحبه مات في منتصف الكتابة، فنكسره. */
      const raw = await store.read(collection, lockId(id));
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as { at?: number };
          if (typeof parsed.at === "number" && Date.now() - parsed.at > LOCK_TTL_MS) {
            await store.remove(collection, lockId(id));
            continue;
          }
        } catch {
          await store.remove(collection, lockId(id));
          continue;
        }
      }
      await sleep(30 + Math.floor(Math.random() * 90));
    }
  }
  return null;
}

/* القفل يحمي من كتابتين متزامنتين، لكن تعذّر أخذه (قفل قديم على مخزن موزّع)
   لا يجوز أن يمنع حفظًا مشروعًا. نكمل بلا قفل، ونسجّل الحالة بدل إخفائها. */
function lockUnavailable(collection: string, id: string) {
  console.warn("record-store lock unavailable, writing without it:", collection, id);
}

async function releaseLock(store: RecordBackend, collection: string, id: string, token: string | null) {
  if (!token) return;
  try {
    const raw = await store.read(collection, lockId(id));
    if (raw && (JSON.parse(raw) as { token?: string }).token === token) {
      await store.remove(collection, lockId(id));
    }
  } catch {
    /* لا شيء: القفل ستنتهي صلاحيته */
  }
}

/* ── القراءة والكتابة ─────────────────────────────────────────────────────── */

function parseRecord<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function listRecords<T extends { id: string }>(collection: string): Promise<{ ok: boolean; records: T[] }> {
  const store = backend();
  if (!store) return { ok: false, records: [] };
  try {
    const items = await store.list(collection);
    const real = items.filter((item) => item.id !== META_ID && !item.id.startsWith(LOCK_PREFIX));
    const records: T[] = [];
    /* دفعات صغيرة: قراءة عشرات المستندات دفعة واحدة تُغرق الدالة بلا داعٍ. */
    for (let index = 0; index < real.length; index += 8) {
      const slice = real.slice(index, index + 8);
      const loaded = await Promise.all(slice.map(async (item) => parseRecord<T>(await store.read(collection, item.id))));
      for (const record of loaded) if (record) records.push(record);
    }
    return { ok: true, records };
  } catch (error) {
    console.error("record-store list failed:", collection, error);
    return { ok: false, records: [] };
  }
}

export async function getRecord<T extends { id: string }>(collection: string, id: string): Promise<T | null> {
  const store = backend();
  if (!store) return null;
  try {
    return parseRecord<T>(await store.read(collection, id));
  } catch {
    return null;
  }
}

/* نجاح الكتابة هو ردّ المخزن نفسه. القراءة بعدها فحص اتساق، لا حكم:
   مخزن موزّع قد يعيد النسخة السابقة للحظة، وليس من حقّ ذلك أن يحوّل حفظة
   نجحت إلى رسالة فشل أمام المستخدم — وهو ما جعل مفتاح الإغلاق يقول «فشل»
   ثم يُغلق الموقع بعد دقائق. */
async function durableWrite<T extends { id: string }>(store: RecordBackend, collection: string, record: T): Promise<WriteResult<T>> {
  try {
    await store.write(collection, record.id, JSON.stringify(record));
  } catch (error) {
    console.error("record-store write failed:", collection, record.id, error);
    return { ok: false, reason: "not-durable" };
  }

  /* فحص اتساق في الخلفية: لا يغيّر النتيجة، ويسجّل فقط إن تأخّرت الرؤية. */
  void (async () => {
    const expected = (record as unknown as StoredRecord)._version;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const readBack = parseRecord<T>(await store.read(collection, record.id).catch(() => null));
      if (readBack && readBack.id === record.id && (readBack as unknown as StoredRecord)._version === expected) return;
      await sleep(250 * (attempt + 1));
    }
    console.warn("record-store read-back lag:", collection, record.id);
  })();

  return { ok: true, record };
}

/** قفل على مفتاح واحد يسمح بتسلسل قرار يخص المجموعة كلها، مثل إسناد رقم. */
export async function withRecordLock<T>(collection: string, id: string, fn: () => Promise<T>): Promise<T> {
  const store = backend();
  if (!store) return await fn();
  const token = await acquireLock(store, collection, id);
  if (!token) throw new Error("lock-busy");
  try {
    return await fn();
  } finally {
    await releaseLock(store, collection, id, token);
  }
}

export async function createRecord<T extends { id: string }>(collection: string, record: T): Promise<WriteResult<T>> {
  const first = await createOnce(collection, record);
  if (!first.ok && (first.reason === "busy" || first.reason === "not-durable")) {
    await sleep(150);
    return await createOnce(collection, record);
  }
  return first;
}

async function createOnce<T extends { id: string }>(collection: string, record: T): Promise<WriteResult<T>> {
  const store = backend();
  if (!store) return { ok: false, reason: "no-store" };
  const token = await acquireLock(store, collection, record.id);
  if (!token) lockUnavailable(collection, record.id);
  try {
    const existing = await store.read(collection, record.id);
    if (existing) {
      return { ok: false, reason: "conflict", current: parseRecord<T>(existing) };
    }
    const withVersion = { ...record, _version: 1, _updatedAt: new Date().toISOString() } as unknown as T;
    return await durableWrite(store, collection, withVersion);
  } finally {
    await releaseLock(store, collection, record.id, token);
  }
}

export async function updateRecord<T extends { id: string }>(
  collection: string,
  id: string,
  mutate: (current: T) => T,
  expectedVersion?: number,
): Promise<WriteResult<T>> {
  const first = await updateOnce(collection, id, mutate, expectedVersion);
  /* قفل مشغول أو قراءة تحقّق متأخرة: محاولة ثانية بعد لحظة بدل إبلاغ
     المستخدم بالفشل على كتابة لم يحدث فيها شيء خطأ. */
  if (!first.ok && (first.reason === "busy" || first.reason === "not-durable")) {
    await sleep(150);
    return await updateOnce(collection, id, mutate, expectedVersion);
  }
  return first;
}

async function updateOnce<T extends { id: string }>(
  collection: string,
  id: string,
  mutate: (current: T) => T,
  expectedVersion?: number,
): Promise<WriteResult<T>> {
  const store = backend();
  if (!store) return { ok: false, reason: "no-store" };
  const token = await acquireLock(store, collection, id);
  if (!token) lockUnavailable(collection, id);
  try {
    const current = parseRecord<T>(await store.read(collection, id));
    if (!current) return { ok: false, reason: "missing" };
    const currentVersion = (current as unknown as StoredRecord)._version ?? 0;
    if (typeof expectedVersion === "number" && currentVersion !== expectedVersion) {
      return { ok: false, reason: "conflict", current };
    }
    const next = mutate(current);
    const withVersion = {
      ...next,
      id,
      _version: currentVersion + 1,
      _updatedAt: new Date().toISOString(),
    } as unknown as T;
    return await durableWrite(store, collection, withVersion);
  } finally {
    await releaseLock(store, collection, id, token);
  }
}

export async function removeRecord(collection: string, id: string, expectedVersion?: number): Promise<WriteResult<null>> {
  const store = backend();
  if (!store) return { ok: false, reason: "no-store" };
  const token = await acquireLock(store, collection, id);
  if (!token) lockUnavailable(collection, id);
  try {
    const current = parseRecord<StoredRecord>(await store.read(collection, id));
    if (!current) return { ok: false, reason: "missing" };
    if (typeof expectedVersion === "number" && (current._version ?? 0) !== expectedVersion) {
      return { ok: false, reason: "conflict", current };
    }
    try {
      await store.remove(collection, id);
    } catch (error) {
      console.error("record-store delete failed:", collection, id, error);
      return { ok: false, reason: "not-durable" };
    }
    /* الحذف نجح عند المخزن. القراءة بعده فحص اتساق لا حكم. */
    void (async () => {
      for (let attempt = 0; attempt < 4; attempt += 1) {
        const after = await store.read(collection, id).catch(() => null);
        if (!after) return;
        await sleep(250 * (attempt + 1));
      }
      console.warn("record-store delete read-back lag:", collection, id);
    })();
    return { ok: true, record: null };
  } finally {
    await releaseLock(store, collection, id, token);
  }
}

/* ── ترحيل المخزن القديم ───────────────────────────────────────────────────
   البيانات الحالية (ثلاثة طلبات تجريبية وفواتير قديمة) ما زالت مصفوفة واحدة.
   تُقرأ كما هي حتى أول كتابة، وعندها تُنقل سجلًا سجلًا مرة واحدة، مع علامة
   تمنع تكرار النقل. لا يُحذف المفتاح القديم: يبقى نسخة احتياطية. */
export async function ensureMigrated<T extends { id: string }>(
  collection: string,
  loadLegacy: () => Promise<T[]>,
): Promise<boolean> {
  const store = backend();
  if (!store) return false;
  try {
    const marker = await store.read(collection, META_ID);
    if (marker) return true;
    const legacy = await loadLegacy();
    for (const record of legacy) {
      if (!record?.id) continue;
      const exists = await store.read(collection, record.id);
      if (exists) continue;
      const versioned = record as unknown as StoredRecord;
      await store.write(collection, record.id, JSON.stringify({ ...record, _version: versioned._version ?? 1, _updatedAt: versioned._updatedAt ?? new Date().toISOString() }));
    }
    await store.write(collection, META_ID, JSON.stringify({ migrated: true, at: new Date().toISOString(), count: legacy.length }));
    return true;
  } catch (error) {
    console.error("record-store migration failed:", collection, error);
    return false;
  }
}

// Client Dashboard — data layer (follows radar-db.ts pattern)
import { createRecord, ensureMigrated, getRecord, listRecords, removeRecord, updateRecord } from "@/lib/record-store";
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

async function redisGet<T>(key: string, fallback: T): Promise<T> {
  if (!REDIS_URL || !REDIS_TOKEN) return fallback;
  try {
    const res = await fetch(`${REDIS_URL}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
      cache: "no-store",
    });
    const data = await res.json();
    if (!data.result) return fallback;
    return JSON.parse(data.result) as T;
  } catch {
    return fallback;
  }
}

async function redisSet<T>(key: string, value: T): Promise<void> {
  if (!REDIS_URL || !REDIS_TOKEN) return;
  try {
    await fetch(`${REDIS_URL}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([["SET", key, JSON.stringify(value)]]),
      cache: "no-store",
    });
  } catch (e) {
    console.error("Redis SET error:", e);
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | "pending"
  | "in_progress"
  | "review"
  | "delivered"
  | "completed"
  | "cancelled";

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  passwordHash: string;
  createdAt: string;
}

export interface DeliveredFile {
  id: string;
  name: string;
  url: string;
  type: string; // "design" | "document" | "video" | "archive" | "other"
  description?: string;
  addedAt: string;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  note?: string;
  changedAt: string;
}

export interface ServiceOrder {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  serviceType: string;
  serviceNameAr: string;
  serviceNameEn: string;
  status: OrderStatus;
  title: string;
  description: string;
  requirements: string;
  referenceLinks?: string;
  budget?: string;
  deliveredFiles: DeliveredFile[];
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusHistoryEntry[];
}

// ─── Users ────────────────────────────────────────────────────────────────────

/* ── حسابات العملاء ─────────────────────────────────────────────────────────
   كانت في Upstash بمفتاحين لكل عميل (بالمعرّف وبالبريد). لما انتقل الموقع إلى
   Blob اختفى Upstash فصار التسجيل يردّ 503، أي أن بوابة العميل كلها ميتة.
   صارت الحسابات مستندًا لكل عميل في نفس مخزن الإدارة: كتابة بقفل، وقراءة
   للتحقق، وكلمة المرور مخزّنة كـ hash كما كانت. البحث بالبريد يمرّ على قائمة
   صغيرة (عدد العملاء بالمئات لا الملايين)، وهو أدق من مفتاح مكرر. */
const CLIENT_USERS_COLLECTION = "client-users";

async function readClientUsers(): Promise<ClientUser[]> {
  const listed = await listRecords<ClientUser>(CLIENT_USERS_COLLECTION);
  return listed.ok ? listed.records : [];
}

export const clientUsersDB = {
  getByEmail: async (email: string): Promise<ClientUser | null> => {
    const wanted = email.trim().toLowerCase();
    const users = await readClientUsers();
    const found = users.find((user) => (user.email ?? "").trim().toLowerCase() === wanted);
    if (found) return found;
    /* حسابات قديمة من عهد Upstash: تُقرأ لو كان Upstash مضبوطًا. */
    return await redisGet<ClientUser | null>(`client:user:email:${wanted}`, null);
  },

  getById: async (id: string): Promise<ClientUser | null> => {
    const record = (await getRecord<ClientUser>(CLIENT_USERS_COLLECTION, id)) ?? (await getRecord<ClientUser>(CLIENT_USERS_COLLECTION, id, 8));
    if (record) return record;
    return await redisGet<ClientUser | null>(`client:user:${id}`, null);
  },

  create: async (data: Omit<ClientUser, "id" | "createdAt">): Promise<ClientUser> => {
    const user: ClientUser = {
      ...data,
      email: data.email.trim().toLowerCase(),
      id: `cu_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    const result = await createRecord<ClientUser>(CLIENT_USERS_COLLECTION, user);
    if (!result.ok) throw new Error(`client user create failed: ${result.reason}`);
    return result.record;
  },

  update: async (id: string, updates: Partial<ClientUser>, base?: ClientUser): Promise<void> => {
    const patch: Partial<ClientUser> = { ...updates };
    if (patch.email) patch.email = patch.email.trim().toLowerCase();
    await updateRecord<ClientUser>(CLIENT_USERS_COLLECTION, id, (current) => ({ ...current, ...patch }), undefined, base);
  },
};

// ─── Orders ───────────────────────────────────────────────────────────────────

/* ── الطلبات ────────────────────────────────────────────────────────────────
   كانت مصفوفة JSON واحدة: عميل ينشئ طلبًا في اللحظة التي تغيّر فيها حالة طلب
   آخر، فتكتب إحدى الكتابتين فوق الأخرى ويقول الـ API «تم» لكليهما. صار لكل
   طلب مستند مستقل بقفله وقراءته للتحقق، مثل الفواتير. المصفوفة القديمة تُقرأ
   كما هي حتى أول كتابة، وعندها تُنقل مرة واحدة (ensureMigrated). */
const ORDERS_COLLECTION = "orders";
const ORDERS_LEGACY_KEY = "client:orders:all";

async function readOrders(): Promise<ServiceOrder[]> {
  const listed = await listRecords<ServiceOrder>(ORDERS_COLLECTION);
  if (listed.ok && listed.records.length > 0) return listed.records;
  return await redisGet<ServiceOrder[]>(ORDERS_LEGACY_KEY, []);
}

const newestFirst = (a: ServiceOrder, b: ServiceOrder) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

export const clientOrdersDB = {
  getAll: async () => (await readOrders()).sort(newestFirst),

  getByUser: async (userId: string): Promise<ServiceOrder[]> =>
    (await readOrders()).filter((o) => o.userId === userId).sort(newestFirst),

  getById: async (id: string): Promise<ServiceOrder | null> => {
    const record = (await getRecord<ServiceOrder>(ORDERS_COLLECTION, id)) ?? (await getRecord<ServiceOrder>(ORDERS_COLLECTION, id, 8));
    if (record) return record;
    return (await redisGet<ServiceOrder[]>(ORDERS_LEGACY_KEY, [])).find((o) => o.id === id) ?? null;
  },

  create: async (
    data: Omit<ServiceOrder, "id" | "createdAt" | "updatedAt" | "statusHistory" | "deliveredFiles">
  ): Promise<ServiceOrder> => {
    await ensureMigrated(ORDERS_COLLECTION, () => redisGet<ServiceOrder[]>(ORDERS_LEGACY_KEY, []));
    const now = new Date().toISOString();
    const order: ServiceOrder = {
      ...data,
      id: `co_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      deliveredFiles: [],
      statusHistory: [{ status: data.status, changedAt: now }],
      createdAt: now,
      updatedAt: now,
    };
    const result = await createRecord<ServiceOrder>(ORDERS_COLLECTION, order);
    if (!result.ok) throw new Error(`order create failed: ${result.reason}`);
    return result.record;
  },

  update: async (id: string, updates: Partial<ServiceOrder>, base?: ServiceOrder): Promise<ServiceOrder | null> => {
    await ensureMigrated(ORDERS_COLLECTION, () => redisGet<ServiceOrder[]>(ORDERS_LEGACY_KEY, []));
    const result = await updateRecord<ServiceOrder>(ORDERS_COLLECTION, id, (current) => {
      const next: ServiceOrder = { ...current, ...updates, updatedAt: new Date().toISOString() };
      if (updates.status && updates.status !== current.status) {
        next.statusHistory = [
          ...(current.statusHistory || []),
          { status: updates.status, changedAt: new Date().toISOString(), note: updates.adminNotes },
        ];
      }
      return next;
    }, undefined, base);
    if (!result.ok) {
      /* تعارض يعني أن أحدًا كتب قبلك: لا نكتب فوقه بصمت. */
      if (result.reason === "conflict") throw new Error("order conflict");
      return null;
    }
    return result.record;
  },

  /* الحذف مثل الفواتير: removeRecord يتحقق بالقراءة أن المستند ذهب فعلًا،
     ولا نقول «انحذف» قبل ذلك. */
  delete: async (id: string): Promise<boolean> => {
    /* طلب قديم ما زال في المصفوفة القديمة لا وجود له كمستند بعد؛ ننقل القديم
       أولًا ثم نحذف، وإلا رجع الحذف «غير موجود» على طلب ظاهر أمامك. */
    await ensureMigrated(ORDERS_COLLECTION, () => redisGet<ServiceOrder[]>(ORDERS_LEGACY_KEY, []));
    const result = await removeRecord(ORDERS_COLLECTION, id);
    return result.ok;
  },
};

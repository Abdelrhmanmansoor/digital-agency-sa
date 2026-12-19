/* اختبار التسابق في المخزن. يُشغَّل بـ: npx tsx tests/record-store.test.ts
   لا يلمس الإنتاج: يستخدم خلفية في الذاكرة بتأخير صناعي يجعل التسابق حقيقيًا. */
import assert from "node:assert/strict";
import {
  MemoryBackend,
  createRecord,
  ensureMigrated,
  listRecords,
  removeRecord,
  updateRecord,
  useBackend,
  type RecordBackend,
} from "../lib/record-store";

interface Row {
  id: string;
  title: string;
  _version?: number;
}

const results: string[] = [];
function pass(name: string) {
  results.push(`PASS ${name}`);
}

async function testConcurrentCreates() {
  const backend = new MemoryBackend(15);
  useBackend(backend);
  const writes = await Promise.all(
    Array.from({ length: 20 }, (_, index) => createRecord<Row>("invoices", { id: `inv-${index}`, title: `فاتورة ${index}` })),
  );
  assert.equal(writes.filter((write) => write.ok).length, 20, "كل كتابة يجب أن تنجح");
  const listed = await listRecords<Row>("invoices");
  assert.equal(listed.records.length, 20, "يجب أن تبقى العشرون جميعًا");
  pass("20 كتابة متزامنة لسجلات مختلفة: بقيت كلها");
}

async function testConcurrentUpdatesOneWins() {
  const backend = new MemoryBackend(15);
  useBackend(backend);
  await createRecord<Row>("contracts", { id: "c-1", title: "عقد" });
  const attempts = await Promise.all(
    Array.from({ length: 5 }, (_, index) =>
      updateRecord<Row>("contracts", "c-1", (current) => ({ ...current, title: `تعديل ${index}` }), 1),
    ),
  );
  const wins = attempts.filter((attempt) => attempt.ok).length;
  const conflicts = attempts.filter((attempt) => !attempt.ok && attempt.reason === "conflict").length;
  assert.equal(wins, 1, "تعديل واحد فقط يجب أن ينجح على نفس الإصدار");
  assert.equal(conflicts, 4, "الباقي يجب أن يُرفض كتعارض لا أن يكتب فوقه");
  pass("خمسة تعديلات متزامنة على إصدار واحد: نجح واحد ورُفض أربعة");
}

async function testStaleWriteRejected() {
  const backend = new MemoryBackend(5);
  useBackend(backend);
  await createRecord<Row>("invoices", { id: "inv-9", title: "أصلية" });
  const first = await updateRecord<Row>("invoices", "inv-9", (current) => ({ ...current, title: "أولى" }), 1);
  assert.ok(first.ok);
  const stale = await updateRecord<Row>("invoices", "inv-9", (current) => ({ ...current, title: "قديمة" }), 1);
  assert.equal(stale.ok, false);
  if (!stale.ok) assert.equal(stale.reason, "conflict");
  const current = await listRecords<Row>("invoices");
  assert.equal(current.records[0].title, "أولى", "الكتابة القديمة يجب ألا تكسب");
  pass("كتابة بإصدار قديم: رُفضت ولم تكتب فوق الأحدث");
}

async function testDeleteVerifies() {
  const backend = new MemoryBackend(5);
  useBackend(backend);
  await createRecord<Row>("store_orders", { id: "o-1", title: "طلب" });
  const wrong = await removeRecord("store_orders", "o-1", 99);
  assert.equal(wrong.ok, false);
  const good = await removeRecord("store_orders", "o-1", 1);
  assert.ok(good.ok);
  const after = await listRecords<Row>("store_orders");
  assert.equal(after.records.length, 0, "الحذف يجب أن يُقرأ فارغًا بعده");
  const again = await removeRecord("store_orders", "o-1");
  assert.equal(again.ok, false);
  pass("الحذف: نسخة خاطئة رُفضت، والصحيحة أزالت السجل فعلًا");
}

async function testConcurrentUpdatesSerialized() {
  const backend = new MemoryBackend(10);
  useBackend(backend);
  await createRecord<Row>("messages", { id: "m-1", title: "0" });
  await Promise.all(
    Array.from({ length: 8 }, (_, index) =>
      updateRecord<Row>("messages", "m-1", (current) => ({ ...current, title: String(index + 1) })),
    ),
  );
  const listed = await listRecords<Row>("messages");
  assert.equal(listed.records.length, 1);
  assert.equal(listed.records[0]._version, 9, "ثمانية تعديلات بلا إصدار = نسخة 9");
  pass("ثمانية تعديلات متزامنة بلا إصدار: تسلسلت ولم يضع السجل");
}

async function testMigrationKeepsLegacy() {
  const backend = new MemoryBackend(2);
  useBackend(backend);
  const legacy: Row[] = [
    { id: "old-1", title: "قديم 1" },
    { id: "old-2", title: "قديم 2" },
    { id: "old-3", title: "قديم 3" },
  ];
  await ensureMigrated<Row>("invoices", async () => legacy);
  const listed = await listRecords<Row>("invoices");
  assert.equal(listed.records.length, 3, "الثلاثة القديمة يجب أن تنتقل");
  await ensureMigrated<Row>("invoices", async () => legacy);
  const again = await listRecords<Row>("invoices");
  assert.equal(again.records.length, 3, "الترحيل مرة واحدة فقط");
  pass("ترحيل المصفوفة القديمة: نُقلت مرة واحدة بلا تكرار");
}

async function testLyingBackendIsCaught() {
  /* خلفية تدّعي الكتابة ولا تحفظها — مثل كتابة تُبتلع بلا خطأ. */
  const honest = new MemoryBackend(0);
  const liar: RecordBackend = {
    kind: "memory",
    conditionalWrite: true,
    list: (collection) => honest.list(collection),
    read: (collection, id) => honest.read(collection, id),
    write: async (collection, id, body, opts) => {
      if (id.startsWith("__lock__")) await honest.write(collection, id, body, opts);
      /* السجل نفسه: تُتجاهل الكتابة */
    },
    remove: (collection, id) => honest.remove(collection, id),
  };
  useBackend(liar);
  const result = await createRecord<Row>("invoices", { id: "ghost", title: "لن تُحفظ" });
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.reason, "not-durable");
  pass("خلفية تفقد الكتابة: أُبلغ عن فشل لا عن نجاح");
}

async function main() {
  await testConcurrentCreates();
  await testConcurrentUpdatesOneWins();
  await testStaleWriteRejected();
  await testDeleteVerifies();
  await testConcurrentUpdatesSerialized();
  await testMigrationKeepsLegacy();
  await testLyingBackendIsCaught();
  console.log(results.join("\n"));
  console.log(`\n${results.length} checks passed`);
}

main().catch((error) => {
  console.error("FAIL", error);
  process.exit(1);
});

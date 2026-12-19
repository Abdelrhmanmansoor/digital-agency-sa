import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { contractsDB, type Contract } from "@/lib/db";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";
import { arabicDate, money, round2 } from "@/lib/invoice-view";

/* نفس قاعدة الفواتير: إن لم يكن المخزن مضبوطًا فالقائمة الفارغة ليست «لا عقود»،
   بل مخزن لم يُقرأ. نقولها صريحة بدلًا من طمأنة كاذبة. */
const storeConfigured = Boolean(
  (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) || process.env.BLOB_READ_WRITE_TOKEN,
);

const TYPE_LABELS: Record<Contract["type"], string> = {
  "service-agreement": "عقد خدمات",
  maintenance: "صيانة ودعم",
  marketing: "تسويق رقمي",
  custom: "مخصص",
};

type ContractStatus = Contract["status"];

const STATUS_LABELS: Record<ContractStatus, string> = {
  draft: "مسودة",
  active: "نشط",
  completed: "مكتمل",
  terminated: "منتهي",
};

const STATUS_TONE: Record<ContractStatus, { bg: string; fg: string }> = {
  draft: { bg: "#efece4", fg: "#5d5a52" },
  active: { bg: "#eaf1f7", fg: "#1f4f7a" },
  completed: { bg: "#e8f3ea", fg: "#1f5b3a" },
  terminated: { bg: "#f0eeea", fg: "#6b675f" },
};

const FILTERS = [
  { key: "all", label: "الكل" },
  { key: "active", label: "نشطة" },
  { key: "draft", label: "مسودات" },
  { key: "completed", label: "مكتملة" },
  { key: "terminated", label: "منتهية" },
] as const;

/** عدّ عربي سليم: للمثنى صيغته، وللجمع صيغته. «2 عقود سارية» تُقرأ كترجمة،
    و«عقدان ساريان» تُقرأ كلامًا. */
function arabicCount(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n >= 3 && n <= 10 ? few : many}`;
}

/** آخر يوم تنفيذ = تاريخ البدء + أيام التنفيذ. نهايته بتوقيت الرياض حتى لا
    يظهر العقد «قارب على الانتهاء» قبل أن ينتهي يومه. */
function deliveryEnd(contract: Contract): number {
  const start = Date.parse(`${(contract.startDate || "").slice(0, 10)}T00:00:00+03:00`);
  const days = Number(contract.deliveryDays) || 0;
  return Number.isFinite(start) ? start + days * 86_400_000 + 86_399_000 : Number.POSITIVE_INFINITY;
}

function ContractRow({ contract }: { contract: Contract }) {
  const status = contract.status;
  const tone = STATUS_TONE[status] ?? STATUS_TONE.draft;
  const endingSoon = status === "active" && deliveryEnd(contract) - Date.now() < 7 * 86_400_000;
  return (
    <li>
      <Link href={`/admin/contracts/${contract.id}`} prefetch={false} className={styles.row} style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
        <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 12.5, fontWeight: 700, color: "var(--ochre)", direction: "ltr" }}>
              {contract.number}
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 20, background: tone.bg, color: tone.fg }}>
              {STATUS_LABELS[status] ?? status}
            </span>
          </span>
          <strong style={{ fontSize: 14.5, overflowWrap: "anywhere" }} dir="auto">
            {contract.clientName || "بلا اسم"}
          </strong>
          <small style={{ fontSize: 11.5 }} dir="auto">
            {TYPE_LABELS[contract.type] ?? contract.type}
            {contract.startDate ? ` · بدأ ${arabicDate(contract.startDate)}` : ""}
          </small>
        </span>
        <span style={{ display: "grid", justifyItems: "end", gap: 3, textAlign: "end" }}>
          <strong style={{ fontSize: 15, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
            {money(contract.totalAmount)} <span style={{ fontSize: 11, color: "var(--muted)" }}>ر.س</span>
          </strong>
          {endingSoon && (
            <small style={{ fontSize: 11, fontWeight: 700, color: "#7a5a05", whiteSpace: "nowrap" }}>
              ينتهي تنفيذه قريبًا
            </small>
          )}
          <Icon name="arrow" />
        </span>
      </Link>
    </li>
  );
}

export default async function ContractsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!(await getSession())) redirect("/admin");
  const params = await searchParams;
  const filter = FILTERS.some((f) => f.key === params.status) ? (params.status as string) : "all";

  const contracts = storeConfigured ? await contractsDB.getAll() : [];
  const active = contracts.filter((c) => c.status === "active");
  const activeValue = round2(active.reduce((sum, c) => sum + (Number(c.totalAmount) || 0), 0));
  const endingSoon = active.filter((c) => deliveryEnd(c) - Date.now() < 7 * 86_400_000).length;
  const drafts = contracts.filter((c) => c.status === "draft").length;

  const rows = contracts
    .filter((c) => filter === "all" || c.status === filter)
    .sort((a, b) => {
      /* النشط أولًا ثم المسودة: هذا ترتيب ما يحتاج متابعة، لا ترتيب الأحدث. */
      const order: Record<ContractStatus, number> = { active: 0, draft: 1, completed: 2, terminated: 3 };
      const byStatus = (order[a.status] ?? 9) - (order[b.status] ?? 9);
      if (byStatus !== 0) return byStatus;
      return (b.startDate || "").localeCompare(a.startDate || "");
    });

  return (
    <Desk active="/admin/contracts" section="العقود" title="العقود" subtitle="كل عقد في بطاقة: مع من، على ماذا، وبكم.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>قيمة العقود السارية</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          {money(activeValue)} <span style={{ fontSize: 16, fontWeight: 600 }}>ر.س</span>
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {!storeConfigured
            ? "مخزن العقود غير مضبوط في هذه البيئة"
            : contracts.length === 0
              ? "لا عقود بعد"
              : [
                  arabicCount(active.length, "عقد واحد ساري", "عقدان ساريان", "عقود سارية", "عقدًا ساريًا"),
                  endingSoon > 0
                    ? arabicCount(
                        endingSoon,
                        "وواحد ينتهي خلال أسبوع",
                        "واثنان ينتهيان خلال أسبوع",
                        "تنتهي خلال أسبوع",
                        "تنتهي خلال أسبوع",
                      )
                    : "",
                  drafts > 0
                    ? arabicCount(drafts, "ومسودة واحدة لم تُفعّل", "ومسودتان لم تُفعّلا", "مسودات لم تُفعّل", "مسودة لم تُفعّل")
                    : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
        </p>
        <div className={styles.actions} style={{ marginTop: 4 }}>
          <Link href="/admin/contracts/new" prefetch={false} className={styles.action} style={{ minHeight: 46, padding: "10px 16px", fontSize: 14.5 }}>
            + عقد جديد
          </Link>
        </div>
      </section>

      {!storeConfigured && (
        <p className={styles.notice} role="status">
          ما قدرنا نقرأ العقود الآن لأن مخزن البيانات غير مضبوط. لن يُحفظ عقد جديد قبل ضبطه.
        </p>
      )}

      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }} role="tablist" aria-label="تصفية العقود">
        {FILTERS.map((item) => {
          const isActive = filter === item.key;
          return (
            <Link
              key={item.key}
              href={`/admin/contracts?status=${item.key}`}
              prefetch={false}
              role="tab"
              aria-selected={isActive}
              style={{
                flex: "none",
                minHeight: 42,
                display: "inline-flex",
                alignItems: "center",
                padding: "0 13px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 700,
                border: `1px solid ${isActive ? "#e0c17a" : "var(--line)"}`,
                background: isActive ? "#fcf0c9" : "var(--card)",
                color: isActive ? "var(--ochre)" : "var(--muted)",
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <DeskSection title={filter === "all" ? "كل العقود" : FILTERS.find((f) => f.key === filter)?.label ?? "العقود"}>
        {rows.length > 0 ? (
          <ul className={styles.list}>
            {rows.map((contract) => (
              <ContractRow key={contract.id} contract={contract} />
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}>
              <Icon name="file" />
            </span>
            <h3>{contracts.length === 0 ? "ما فيه عقود بعد" : "ما فيه عقود في هذا التصنيف"}</h3>
            <p>
              {contracts.length === 0
                ? "أول عقد يُنشأ هنا يأخذ رقمًا في سلسلة C، ويُطبع من صفحته ويُشارك مع العميل."
                : "جرّب تصنيفًا آخر، أو أنشئ عقدًا جديدًا."}
            </p>
            {contracts.length === 0 && (
              <Link href="/admin/contracts/new" prefetch={false} className={styles.action} style={{ minHeight: 44 }}>
                إنشاء عقد
              </Link>
            )}
          </div>
        )}
      </DeskSection>

      {contracts.length > 0 && (
        <p className={styles.muted} style={{ fontSize: 11.5, textAlign: "center" }}>
          الحذف من صفحة العقد، حتى لا يُحذف عقد بضغطة عابرة.
        </p>
      )}
    </Desk>
  );
}

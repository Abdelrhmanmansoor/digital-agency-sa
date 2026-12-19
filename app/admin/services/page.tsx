import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { CATALOG_CATEGORIES } from "@/lib/services-catalog";
import { isStaticService, readServices } from "@/lib/services-store";
import { Desk, DeskSection, Icon } from "@/components/admin/Desk";
import styles from "@/components/admin/Desk.module.css";

const CATEGORY_LABEL = new Map(CATALOG_CATEGORIES.map((category) => [category.id, category.ar]));

const STATE_FILTERS = [
  { key: "all", label: "الكل" },
  { key: "published", label: "ظاهرة" },
  { key: "hidden", label: "مخفية" },
] as const;

const PAGE_SIZE = 40;

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string; state?: string; limit?: string }>;
}) {
  if (!(await getSession())) redirect("/admin");

  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 80);
  const cat = CATALOG_CATEGORIES.some((category) => category.id === params.cat) ? (params.cat as string) : "all";
  const state = STATE_FILTERS.some((item) => item.key === params.state) ? (params.state as string) : "all";
  const limit = Math.min(400, Math.max(PAGE_SIZE, Number(params.limit) || PAGE_SIZE));

  const all = await readServices({ includeHidden: true });
  const needle = query.toLowerCase();
  const matched = all.filter((service) => {
    if (cat !== "all" && service.cat !== cat) return false;
    if (state === "published" && service.published === false) return false;
    if (state === "hidden" && service.published !== false) return false;
    if (!needle) return true;
    return [service.ar, service.en, service.slug, service.promiseAr, service.promiseEn]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle));
  });

  const visible = matched.slice(0, limit);
  const hidden = all.filter((service) => service.published === false).length;
  const custom = all.filter((service) => !isStaticService(service.slug)).length;

  const baseQuery = (extra: Record<string, string>) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (cat !== "all") search.set("cat", cat);
    if (state !== "all") search.set("state", state);
    for (const [key, value] of Object.entries(extra)) search.set(key, value);
    const text = search.toString();
    return text ? `/admin/services?${text}` : "/admin/services";
  };

  return (
    <Desk active="/admin/services" section="المحتوى" title="الخدمات" subtitle="أضف خدمة، عدّل نصها، أو أخفِ واحدة من غير ما تمسحها.">
      <section data-own-spacing className={styles.hero}>
        <p className={styles.eyebrow}>دليل الخدمات</p>
        <h2 style={{ fontSize: 30, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
          {all.length} <span style={{ fontSize: 16, fontWeight: 600 }}>خدمة</span>
        </h2>
        <p style={{ fontSize: 13, opacity: 0.9 }}>
          {hidden === 0 && custom === 0
            ? "كل الخدمات ظاهرة، وما فيه شيء مخفي."
            : [
                hidden > 0 ? `${hidden} مخفية` : "",
                custom > 0 ? `${custom} مضافة من اللوحة` : "",
                `${all.length - hidden} ظاهرة`,
              ]
                .filter(Boolean)
                .join(" · ")}
        </p>
        <div className={styles.actions} style={{ marginTop: 4 }}>
          <Link href="/admin/services/new" prefetch={false} className={styles.action} style={{ minHeight: 46, padding: "10px 16px", fontSize: 14.5 }}>
            + خدمة جديدة
          </Link>
        </div>
      </section>

      <form action="/admin/services" method="get" style={{ display: "flex", gap: 8 }}>
        <input
          name="q"
          defaultValue={query}
          placeholder="ابحث باسم الخدمة أو رابطها"
          style={{
            flex: 1, minWidth: 0, minHeight: 46, padding: "10px 12px", fontSize: 15, fontFamily: "inherit",
            color: "var(--ink)", background: "var(--card)", border: "1px solid var(--line)", borderRadius: 10,
          }}
        />
        {cat !== "all" && <input type="hidden" name="cat" value={cat} />}
        {state !== "all" && <input type="hidden" name="state" value={state} />}
        <button type="submit" style={{ minHeight: 46, padding: "0 14px", borderRadius: 10, border: "1px solid var(--line)", background: "var(--card)", fontFamily: "inherit", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}>
          بحث
        </button>
      </form>

      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }} role="tablist" aria-label="حالة الخدمات">
        {STATE_FILTERS.map((item) => {
          const active = state === item.key;
          return (
            <Link
              key={item.key}
              href={baseQuery({ state: item.key === "all" ? "" : item.key })}
              prefetch={false}
              role="tab"
              aria-selected={active}
              style={{
                flex: "none", minHeight: 40, display: "inline-flex", alignItems: "center", padding: "0 13px", borderRadius: 999,
                fontSize: 12.5, fontWeight: 700, border: `1px solid ${active ? "#e0c17a" : "var(--line)"}`,
                background: active ? "#fcf0c9" : "var(--card)", color: active ? "var(--ochre)" : "var(--muted)",
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }} role="tablist" aria-label="فئات الخدمات">
        {[{ id: "all", ar: "كل الفئات" }, ...CATALOG_CATEGORIES].map((category) => {
          const active = cat === category.id;
          return (
            <Link
              key={category.id}
              href={baseQuery({ cat: category.id === "all" ? "" : category.id })}
              prefetch={false}
              role="tab"
              aria-selected={active}
              style={{
                flex: "none", minHeight: 40, display: "inline-flex", alignItems: "center", padding: "0 13px", borderRadius: 999,
                fontSize: 12.5, fontWeight: 700, border: `1px solid ${active ? "#e0c17a" : "var(--line)"}`,
                background: active ? "#fcf0c9" : "var(--card)", color: active ? "var(--ochre)" : "var(--muted)",
              }}
            >
              {category.ar}
            </Link>
          );
        })}
      </div>

      <DeskSection title={query ? `نتائج «${query}»` : cat === "all" ? "كل الخدمات" : CATEGORY_LABEL.get(cat as never) ?? "الخدمات"}>
        {visible.length > 0 ? (
          <>
            <ul className={styles.list}>
              {visible.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/admin/services/${encodeURIComponent(service.slug)}`}
                    prefetch={false}
                    className={styles.row}
                    style={{ gridTemplateColumns: "34px minmax(0,1fr) auto", opacity: service.published === false ? 0.66 : 1 }}
                  >
                    <span className={styles.icon}><Icon name="file" /></span>
                    <span style={{ display: "grid", gap: 2, minWidth: 0 }}>
                      <strong style={{ fontSize: 14.5 }} dir="auto">{service.ar}</strong>
                      <small style={{ fontFamily: "'Space Mono', monospace", fontSize: 10.5, direction: "ltr" }}>{service.slug}</small>
                      <small style={{ fontSize: 11 }}>
                        {CATEGORY_LABEL.get(service.cat as never) ?? service.cat}
                        {service.published === false ? " · مخفية" : ""}
                        {!isStaticService(service.slug) ? " · مضافة من اللوحة" : ""}
                      </small>
                    </span>
                    <Icon name="arrow" />
                  </Link>
                </li>
              ))}
            </ul>
            {matched.length > visible.length && (
              <p style={{ textAlign: "center", marginTop: 10 }}>
                <Link href={baseQuery({ limit: String(limit + PAGE_SIZE) })} prefetch={false} className={styles.link}>
                  عرض المزيد ({matched.length - visible.length} متبقية)
                </Link>
              </p>
            )}
          </>
        ) : (
          <div className={styles.empty}>
            <span className={styles.icon}><Icon name="file" /></span>
            <h3>{query ? "ما فيه خدمة بهذا البحث" : "ما فيه خدمات في هذا التصنيف"}</h3>
            <p>{query ? "جرّب كلمة أخرى أو ابحث بالرابط." : "غيّر الفئة أو أضف خدمة جديدة."}</p>
            <Link href="/admin/services/new" prefetch={false} className={styles.action} style={{ minHeight: 44 }}>إضافة خدمة</Link>
          </div>
        )}
      </DeskSection>

      <p className={styles.muted} style={{ fontSize: 11.5, textAlign: "center" }}>
        {matched.length} خدمة في هذا العرض. التعديل لا يغيّر رابط الصفحة، والإخفاء يبقيها بلا صفحة عامة.
      </p>
    </Desk>
  );
}

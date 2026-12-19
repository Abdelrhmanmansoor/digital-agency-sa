"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "@/components/admin/Desk.module.css";
import type { Invoice, InvoiceItem } from "@/lib/db";
import { currencyLabel, money, round2 } from "@/lib/invoice-view";

/* محرّر الفاتورة. مصمّم للجوال أولًا: كل بند بطاقة قائمة بذاتها، الحقول
   بعرض كامل وارتفاع لمس مريح، والمجموع يتحدّث أثناء الكتابة بدل انتظار
   الحفظ. الضريبة مطفأة افتراضيًا لأن قاعدته: لا تُضاف إلا إذا كان الرقم
   يستدعيها. */

export interface PaymentDraft {
  bankName: string;
  accountHolder: string;
  iban: string;
  instructions: string;
}

const EMPTY_PAYMENT: PaymentDraft = { bankName: "", accountHolder: "", iban: "", instructions: "" };

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function plusDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function newItem(): InvoiceItem {
  return { id: `it-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, descAr: "", descEn: "", qty: 1, unitPrice: 0, total: 0 };
}

const input: React.CSSProperties = {
  width: "100%",
  minHeight: 48,
  padding: "11px 12px",
  fontSize: 16,
  fontFamily: "inherit",
  color: "var(--ink)",
  background: "#fff",
  border: "1px solid var(--line)",
  borderRadius: 10,
  outlineOffset: 2,
};

function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <label style={{ display: "grid", gap: 5 }}>
      <span style={{ fontSize: 12.5, fontWeight: 700 }}>{children}</span>
      {hint && <span style={{ fontSize: 11.5, color: "var(--muted)", marginTop: -3 }}>{hint}</span>}
    </label>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: 14, display: "grid", gap: 11 }}>
      <h2 style={{ fontSize: 15, fontWeight: 700 }}>{title}</h2>
      {children}
    </section>
  );
}

export default function InvoiceEditor({ initial, defaultPayment }: { initial?: Invoice; defaultPayment?: PaymentDraft }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saving, setSaving] = useState<"draft" | "sent" | null>(null);
  const [error, setError] = useState("");

  const [clientName, setClientName] = useState(initial?.clientName ?? "");
  const [clientCompany, setClientCompany] = useState(initial?.clientCompany ?? "");
  const [clientEmail, setClientEmail] = useState(initial?.clientEmail ?? "");
  const [clientPhone, setClientPhone] = useState(initial?.clientPhone ?? "");

  const [items, setItems] = useState<InvoiceItem[]>(
    initial?.items?.length ? initial.items : [newItem()],
  );

  const [vatOn, setVatOn] = useState((initial?.vatRate ?? 0) > 0);
  const [vatRate, setVatRate] = useState(initial?.vatRate && initial.vatRate > 0 ? initial.vatRate : 15);
  const [discountType, setDiscountType] = useState<"amount" | "percent">(initial?.discountType ?? "amount");
  const [discountValue, setDiscountValue] = useState(String(initial?.discount ?? ""));

  const [issueDate, setIssueDate] = useState(initial?.issueDate?.slice(0, 10) ?? today());
  const [dueDate, setDueDate] = useState(initial?.dueDate?.slice(0, 10) ?? plusDays(14));
  const [notesAr, setNotesAr] = useState(initial?.notesAr ?? "");
  const [thankYouAr, setThankYouAr] = useState(initial?.thankYouAr ?? "شكرًا لتعاملكم مع سليمان.");

  const initialPayment = useMemo<PaymentDraft>(() => {
    const existing = (initial?.paymentOptions ?? []).find((o) => o.enabled);
    if (existing) {
      return {
        bankName: existing.bankName ?? "",
        accountHolder: existing.accountHolder ?? "",
        iban: existing.iban ?? existing.accountNumber ?? "",
        instructions: existing.instructions ?? "",
      };
    }
    if (initial?.iban || initial?.bankName) {
      return { bankName: initial.bankName ?? "", accountHolder: initial.accountHolder ?? "", iban: initial.iban ?? "", instructions: "" };
    }
    return defaultPayment ?? EMPTY_PAYMENT;
  }, [initial, defaultPayment]);

  const [payment, setPayment] = useState<PaymentDraft>(initialPayment);

  const currency = currencyLabel(initial?.currency ?? "SAR");

  const totals = useMemo(() => {
    const subtotal = round2(items.reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0), 0));
    const discountRaw = Number(discountValue) || 0;
    const discount = round2(discountType === "percent" ? (subtotal * discountRaw) / 100 : discountRaw);
    const net = Math.max(0, round2(subtotal - discount));
    const vat = vatOn ? round2((net * (Number(vatRate) || 0)) / 100) : 0;
    return { subtotal, discount, vat, total: round2(net + vat) };
  }, [items, discountValue, discountType, vatOn, vatRate]);

  const setItem = (id: string, patch: Partial<InvoiceItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length === 1 ? prev : prev.filter((item) => item.id !== id)));
  };

  const save = async (status: "draft" | "sent") => {
    setError("");
    if (!clientName.trim()) {
      setError("اكتب اسم العميل أولًا.");
      return;
    }
    const cleaned = items
      .filter((item) => item.descAr.trim() || Number(item.unitPrice) > 0)
      .map((item) => ({
        ...item,
        qty: Number(item.qty) || 1,
        unitPrice: Number(item.unitPrice) || 0,
        total: round2((Number(item.qty) || 1) * (Number(item.unitPrice) || 0)),
      }));
    if (!cleaned.length || !cleaned.some((item) => item.descAr.trim() && item.total > 0)) {
      setError("أضف بندًا واحدًا على الأقل بوصف وسعر.");
      return;
    }
    if (!issueDate || !dueDate) {
      setError("تاريخ الإصدار والاستحقاق مطلوبان.");
      return;
    }

    const hasAccount = payment.bankName.trim() || payment.iban.trim() || payment.accountHolder.trim();
    const payload = {
      template: initial?.template ?? "classic",
      clientName: clientName.trim(),
      clientCompany: clientCompany.trim() || undefined,
      clientEmail: clientEmail.trim(),
      clientPhone: clientPhone.trim(),
      items: cleaned,
      subtotal: totals.subtotal,
      discount: Number(discountValue) || 0,
      discountType,
      discountAmount: totals.discount,
      vatRate: vatOn ? Number(vatRate) || 0 : 0,
      vat: totals.vat,
      vatExempt: !vatOn,
      total: totals.total,
      currency: initial?.currency ?? "SAR",
      status: initial?.status && initial.status !== "draft" ? initial.status : status,
      issueDate,
      dueDate,
      notesAr: notesAr.trim() || undefined,
      thankYouAr: thankYouAr.trim() || undefined,
      titleAr: initial?.titleAr ?? "فاتورة",
      paymentOptions: hasAccount
        ? [{
            id: "pm-1",
            kind: "bank" as const,
            label: payment.bankName.trim() ? `تحويل بنكي — ${payment.bankName.trim()}` : "تحويل بنكي",
            enabled: true,
            bankName: payment.bankName.trim() || undefined,
            accountHolder: payment.accountHolder.trim() || undefined,
            iban: payment.iban.trim() || undefined,
            instructions: payment.instructions.trim() || undefined,
          }]
        : [],
      selectedPaymentMethod: "bank" as const,
    };

    setSaving(status);
    try {
      const res = await fetch(
        initial ? `/api/admin/invoices/${initial.id}` : "/api/admin/invoices",
        {
          method: initial ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) throw new Error("failed");
      const saved = await res.json();
      const id = initial?.id ?? saved?.id;
      startTransition(() => router.push(id ? `/admin/invoices/${id}` : "/admin/invoices"));
    } catch {
      setError("ما قدرنا نحفظ الفاتورة. تحقّق من الاتصال وجرّب مرة ثانية.");
    } finally {
      setSaving(null);
    }
  };

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <Card title="العميل">
        <Label>اسم العميل</Label>
        <input style={input} value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="مثال: مؤسسة رواق" autoComplete="off" />
        <Label hint="اختياري">الشركة</Label>
        <input style={input} value={clientCompany} onChange={(e) => setClientCompany(e.target.value)} autoComplete="off" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
          <div style={{ display: "grid", gap: 5 }}>
            <Label hint="اختياري">البريد</Label>
            <input style={{ ...input, direction: "ltr" }} value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} inputMode="email" autoComplete="off" />
          </div>
          <div style={{ display: "grid", gap: 5 }}>
            <Label hint="اختياري">الجوال</Label>
            <input style={{ ...input, direction: "ltr" }} value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} inputMode="tel" autoComplete="off" />
          </div>
        </div>
      </Card>

      <Card title="البنود">
        {items.map((item, index) => (
          <div key={item.id} style={{ display: "grid", gap: 8, padding: "10px 0", borderTop: index === 0 ? "none" : "1px solid var(--line)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span style={{ fontSize: 12, color: "var(--muted)" }}>بند {index + 1}</span>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                disabled={items.length === 1}
                style={{ minHeight: 38, padding: "0 10px", borderRadius: 8, border: "1px solid var(--line)", background: "#fff", color: items.length === 1 ? "var(--muted)" : "#8a2f1d", fontSize: 12.5, fontFamily: "inherit", cursor: items.length === 1 ? "default" : "pointer" }}
              >
                حذف
              </button>
            </div>
            <input
              style={input}
              value={item.descAr}
              onChange={(e) => setItem(item.id, { descAr: e.target.value })}
              placeholder="وصف البند، مثل: تصميم وتجهيز متجر سلة"
            />
            <div style={{ display: "grid", gridTemplateColumns: "84px minmax(0,1fr) auto", gap: 8, alignItems: "end" }}>
              <div style={{ display: "grid", gap: 4 }}>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>الكمية</span>
                <input style={{ ...input, textAlign: "center" }} value={item.qty} onChange={(e) => setItem(item.id, { qty: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} inputMode="decimal" />
              </div>
              <div style={{ display: "grid", gap: 4 }}>
                <span style={{ fontSize: 11, color: "var(--muted)" }}>السعر ({currency})</span>
                <input style={input} value={item.unitPrice} onChange={(e) => setItem(item.id, { unitPrice: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} inputMode="decimal" />
              </div>
              <strong style={{ fontSize: 13.5, fontVariantNumeric: "tabular-nums", paddingBottom: 14, whiteSpace: "nowrap" }}>
                {money((Number(item.qty) || 0) * (Number(item.unitPrice) || 0))}
              </strong>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setItems((prev) => [...prev, newItem()])}
          style={{ minHeight: 46, borderRadius: 10, border: "1px dashed #d8cdb2", background: "#fdf8ea", color: "var(--ochre)", fontWeight: 700, fontSize: 14, fontFamily: "inherit", cursor: "pointer" }}
        >
          + إضافة بند
        </button>
      </Card>

      <Card title="الضريبة والخصم">
        <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, minHeight: 44 }}>
          <span style={{ display: "grid", gap: 2 }}>
            <strong style={{ fontSize: 13.5 }}>ضريبة القيمة المضافة</strong>
            <span style={{ fontSize: 11.5, color: "var(--muted)" }}>لا تُضاف إلا إذا كان الرقم يستدعيها.</span>
          </span>
          <input
            type="checkbox"
            checked={vatOn}
            onChange={(e) => setVatOn(e.target.checked)}
            style={{ width: 24, height: 24, accentColor: "#725200" }}
          />
        </label>
        {vatOn && (
          <div style={{ display: "grid", gap: 5 }}>
            <Label>النسبة %</Label>
            <input style={{ ...input, maxWidth: 120 }} value={vatRate} onChange={(e) => setVatRate(Number(e.target.value.replace(/[^\d.]/g, "")) || 0)} inputMode="decimal" />
          </div>
        )}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9, alignItems: "end" }}>
          <div style={{ display: "grid", gap: 5 }}>
            <Label hint="اختياري">الخصم</Label>
            <input style={input} value={discountValue} onChange={(e) => setDiscountValue(e.target.value.replace(/[^\d.]/g, ""))} inputMode="decimal" placeholder="0" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {(["amount", "percent"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setDiscountType(type)}
                style={{
                  minHeight: 46, borderRadius: 10, fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer",
                  border: `1px solid ${discountType === type ? "#e0c17a" : "var(--line)"}`,
                  background: discountType === type ? "#fcf0c9" : "#fff",
                  color: discountType === type ? "var(--ochre)" : "var(--muted)",
                }}
              >
                {type === "amount" ? `مبلغ (${currency})` : "نسبة %"}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card title="التواريخ">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
          <div style={{ display: "grid", gap: 5 }}>
            <Label>الإصدار</Label>
            <input type="date" style={input} value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
          </div>
          <div style={{ display: "grid", gap: 5 }}>
            <Label>الاستحقاق</Label>
            <input type="date" style={input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>
      </Card>

      <Card title="حساب الدفع">
        <p style={{ fontSize: 11.5, color: "var(--muted)", margin: 0 }}>حساب واحد يظهر على الفاتورة. اتركه فارغًا إن لم تكن الفاتورة جاهزة للتحويل.</p>
        <Label hint="مثال: مصرف الراجحي">البنك</Label>
        <input style={input} value={payment.bankName} onChange={(e) => setPayment({ ...payment, bankName: e.target.value })} autoComplete="off" />
        <Label>صاحب الحساب</Label>
        <input style={input} value={payment.accountHolder} onChange={(e) => setPayment({ ...payment, accountHolder: e.target.value })} autoComplete="off" />
        <Label>الآيبان</Label>
        <input style={{ ...input, direction: "ltr", fontFamily: "'Space Mono', monospace", letterSpacing: "0.05em" }} value={payment.iban} onChange={(e) => setPayment({ ...payment, iban: e.target.value })} autoComplete="off" inputMode="text" />
        <Label hint="اختياري">تعليمات التحويل</Label>
        <input style={input} value={payment.instructions} onChange={(e) => setPayment({ ...payment, instructions: e.target.value })} placeholder="مثال: اكتب رقم الفاتورة في خانة الغرض." autoComplete="off" />
      </Card>

      <Card title="ملاحظات">
        <Label hint="اختياري">ملاحظات تظهر أسفل الفاتورة</Label>
        <textarea style={{ ...input, minHeight: 84, lineHeight: 1.6 }} value={notesAr} onChange={(e) => setNotesAr(e.target.value)} />
        <Label hint="اختياري">سطر الشكر</Label>
        <input style={input} value={thankYouAr} onChange={(e) => setThankYouAr(e.target.value)} />
      </Card>

      <section style={{ position: "sticky", bottom: 64, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 12, padding: 12, display: "grid", gap: 9, boxShadow: "0 -6px 18px #20160a0f" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>
            المجموع {totals.discount > 0 ? `· خصم ${money(totals.discount)}` : ""} {totals.vat > 0 ? `· ضريبة ${money(totals.vat)}` : ""}
          </span>
          <strong style={{ fontSize: 20, fontVariantNumeric: "tabular-nums" }}>{money(totals.total)} {currency}</strong>
        </div>
        {error && <p role="alert" style={{ margin: 0, fontSize: 12.5, color: "#8a2f1d" }}>{error}</p>}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button
            type="button"
            onClick={() => save("draft")}
            disabled={saving !== null || pending}
            style={{ minHeight: 48, borderRadius: 10, border: "1px solid var(--line)", background: "#fff", color: "var(--ink)", fontWeight: 700, fontSize: 14, fontFamily: "inherit", cursor: "pointer" }}
          >
            {saving === "draft" ? "جارٍ الحفظ…" : initial ? "حفظ التعديل" : "حفظ كمسودة"}
          </button>
          <button
            type="button"
            onClick={() => save("sent")}
            disabled={saving !== null || pending}
            style={{ minHeight: 48, borderRadius: 10, border: "1px solid #e0c17a", background: "#fcf0c9", color: "var(--ochre)", fontWeight: 800, fontSize: 14, fontFamily: "inherit", cursor: "pointer" }}
          >
            {saving === "sent" ? "جارٍ الحفظ…" : "حفظ كمرسلة"}
          </button>
        </div>
        <Link href={initial ? `/admin/invoices/${initial.id}` : "/admin/invoices"} prefetch={false} style={{ fontSize: 12, color: "var(--muted)", textAlign: "center" }}>
          رجوع دون حفظ
        </Link>
      </section>
    </div>
  );
}

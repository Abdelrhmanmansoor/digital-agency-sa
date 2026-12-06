/* Payment marks, trimmed to their drawn area (public/payments/t for the SVGs)
   so one rule can size them: `h` is the optical height in a 40px chip —
   wordmarks run short, square marks run taller, and they read as one row. */
export type PayMark = { name: string; src: string; h: number };

export const PAY_MARKS: PayMark[] = [
  { name: "mada", src: "/payments/t/mada.svg", h: 17 },
  { name: "Visa", src: "/payments/t/visa.svg", h: 14 },
  { name: "Mastercard", src: "/payments/t/mastercard.svg", h: 22 },
  { name: "Apple Pay", src: "/payments/t/applepay.svg", h: 27 },
  { name: "STC Pay", src: "/payments/pm-stc-pay.png", h: 17 },
  { name: "Barq", src: "/payments/barq.png", h: 24 },
  { name: "PayPal", src: "/payments/t/paypal.svg", h: 22 },
  { name: "Western Union", src: "/payments/pm-western-union.png", h: 11 },
  { name: "Bank transfer", src: "/payments/t/bank-transfer.svg", h: 20 },
  { name: "Al Rajhi Bank", src: "/payments/pm-alrajhi.png", h: 18 },
  { name: "Alinma Bank", src: "/payments/pm-alinma.png", h: 18 },
  { name: "Bank Albilad", src: "/payments/pm-albilad.png", h: 18 },
];

/* What a customer pays a store with — the subset shown on store pitches. */
export const STORE_PAY = ["mada", "Visa", "Mastercard", "Apple Pay", "STC Pay"].map((n) => PAY_MARKS.find((m) => m.name === n)!);

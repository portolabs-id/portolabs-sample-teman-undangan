export const PLAN_KEYS = ["utama", "premium"] as const;
export type PlanKey = (typeof PLAN_KEYS)[number];

export type PlanInfo = {
  label: string;
  /** One-time price in rupiah. */
  price: number;
  /** Price before the discount, shown struck through. */
  wasPrice: number;
  tagline: string;
  perks: string[];
};

export const PLANS: Record<PlanKey, PlanInfo> = {
  utama: {
    label: "Paket Utama",
    price: 30_000,
    wasPrice: 150_000,
    tagline: "Undangan digital dan semua alat perencanaan, sekali bayar.",
    perks: [
      "Undangan digital bisa disimpan, diterbitkan, dan dibagikan ke tiap tamu",
      "10 tema undangan dasar, bisa diganti kapan saja",
      "Galeri foto, amplop digital, RSVP, dan ucapan tamu",
      "Checklist persiapan yang tenggatnya mengikuti tanggal pernikahan",
      "Daftar tamu, budget, tabungan, dan seserahan",
      "Survey vendor, vendor, rundown hari-H, musik, dan dokumen",
      "Sekali bayar, tanpa langganan dan tanpa tagihan bulanan",
    ],
  },
  premium: {
    label: "Premium",
    price: 50_000,
    wasPrice: 300_000,
    tagline: "Semua isi Paket Utama, ditambah 40 tema Premium dan moodboard.",
    perks: [
      "Semua yang ada di Paket Utama",
      "Semua 50 tema undangan, termasuk 40 tema Premium",
      "Moodboard untuk menjelaskan konsep hari pernikahan ke vendor",
    ],
  },
};

/** Whether an account on `plan` (null while browsing for free) may use a feature that needs `required`. */
export function planCovers(plan: PlanKey | null, required: PlanKey): boolean {
  if (!plan) return false;
  return plan === "premium" || required === "utama";
}

const RUPIAH = new Intl.NumberFormat("id-ID");

export function formatRupiah(amount: number): string {
  return `Rp${RUPIAH.format(amount)}`;
}

export function discountPercent(plan: PlanInfo): number {
  return Math.round((1 - plan.price / plan.wasPrice) * 100);
}

/** Thrown by server actions when the account's package does not cover the feature. */
export const PLAN_REQUIRED = "PLAN_REQUIRED";

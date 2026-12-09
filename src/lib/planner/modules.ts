import type { PlanKey } from "@/lib/plans/config";

/** Columns of `planner_items` a module can expose as form fields. */
export type FieldKey = "title" | "category" | "amount" | "amountPaid" | "date" | "time" | "contact" | "link" | "note";

export type FieldDef = {
  key: FieldKey;
  label: string;
  placeholder?: string;
  /** `category` only: the fixed choices. Without it the category is free text. */
  options?: readonly string[];
  /** `amount` only: a plain count ("3 orang") instead of rupiah. */
  unit?: string;
};

export type StatKey = "count" | "done" | "amount" | "paid" | "remaining";

export type ModuleDef = {
  key: string;
  label: string;
  /** What one row is called, lowercase, as in "Tambah tugas". */
  noun: string;
  description: string;
  minPlan: PlanKey;
  /** Form fields in order. Every module has `title` first. */
  fields: readonly FieldDef[];
  /** Label of the tick box, for modules whose rows can be completed. */
  checkLabel?: string;
  stats: readonly { key: StatKey; label: string }[];
  sort: "date" | "time" | "created";
  empty: { title: string; body: string };
};

const VENDOR_TYPES = [
  "Venue", "Katering", "Dekorasi", "Rias & busana", "Dokumentasi", "Hiburan", "Undangan & suvenir", "Lainnya",
] as const;

export const CHECKLIST_CATEGORIES = [
  "Administrasi", "Keluarga & adat", "Venue & katering", "Rias & busana", "Dokumentasi", "Undangan & tamu", "Acara",
  "Persiapan diri", "Lainnya", "Setelah acara",
] as const;

export const SESERAHAN_BOXES = ["Pakaian", "Aksesoris", "Perawatan", "Rias", "Ibadah", "Lainnya"] as const;

export const MODULES: readonly ModuleDef[] = [
  {
    key: "checklist",
    label: "Checklist",
    noun: "tugas",
    description: "Semua yang perlu diurus sebelum hari-H, dengan tenggat yang dihitung dari tanggal pernikahan.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Tugas", placeholder: "Kunci tanggal dengan kedua keluarga" },
      { key: "category", label: "Bagian", options: CHECKLIST_CATEGORIES },
      { key: "date", label: "Tenggat" },
      { key: "note", label: "Catatan" },
    ],
    checkLabel: "Selesai",
    stats: [{ key: "done", label: "Selesai" }, { key: "count", label: "Total tugas" }],
    sort: "date",
    empty: { title: "Belum ada tugas", body: "Tulis apa saja yang perlu diurus, lalu centang satu per satu." },
  },
  {
    key: "tamu",
    label: "Tamu",
    noun: "tamu",
    description: "Siapa saja yang diundang, berapa kursi yang perlu disiapkan, dan undangan mana yang sudah terkirim.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Nama tamu", placeholder: "Budi Santoso" },
      { key: "category", label: "Kelompok", options: ["Keluarga", "Teman", "Rekan kerja", "Tetangga", "Lainnya"] },
      { key: "amount", label: "Jumlah orang", unit: "orang" },
      { key: "contact", label: "No. WhatsApp", placeholder: "0812…" },
      { key: "note", label: "Catatan" },
    ],
    checkLabel: "Undangan terkirim",
    stats: [{ key: "count", label: "Tamu" }, { key: "amount", label: "Kursi" }, { key: "done", label: "Undangan terkirim" }],
    sort: "created",
    empty: { title: "Belum ada tamu", body: "Catat siapa saja yang diundang supaya jumlah kursi dan undangannya terpantau." },
  },
  {
    key: "budget",
    label: "Budget",
    noun: "pengeluaran",
    description: "Perkiraan biaya tiap bagian pernikahan, dan berapa yang sudah benar-benar dibayar.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Pengeluaran", placeholder: "Sewa gedung" },
      { key: "category", label: "Bagian", options: VENDOR_TYPES },
      { key: "amount", label: "Perkiraan biaya" },
      { key: "amountPaid", label: "Sudah dibayar" },
      { key: "date", label: "Jatuh tempo" },
      { key: "note", label: "Catatan" },
    ],
    stats: [
      { key: "amount", label: "Dialokasikan" },
      { key: "paid", label: "Sudah dibayar" },
      { key: "remaining", label: "Sisa tagihan" },
    ],
    sort: "date",
    empty: { title: "Belum ada pengeluaran", body: "Catat perkiraan biaya tiap bagian, lalu pantau berapa yang sudah dibayar." },
  },
  {
    key: "tabungan",
    label: "Tabungan",
    noun: "setoran",
    description: "Berapa yang sudah disisihkan untuk pernikahan, setoran demi setoran.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Keterangan", placeholder: "Setoran Desember" },
      { key: "amount", label: "Jumlah" },
      { key: "date", label: "Tanggal" },
      { key: "note", label: "Catatan" },
    ],
    stats: [{ key: "amount", label: "Terkumpul" }, { key: "count", label: "Setoran" }],
    sort: "date",
    empty: { title: "Belum ada setoran", body: "Catat tiap kali menyisihkan uang untuk pernikahan." },
  },
  {
    key: "seserahan",
    label: "Seserahan",
    noun: "barang",
    description: "Isi hantaran, ditata per kotak, dengan harga dan status belinya.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Barang", placeholder: "Kebaya" },
      { key: "category", label: "Kotak", options: SESERAHAN_BOXES },
      { key: "amount", label: "Harga" },
      { key: "note", label: "Catatan" },
    ],
    checkLabel: "Sudah dibeli",
    stats: [{ key: "done", label: "Sudah dibeli" }, { key: "count", label: "Barang" }, { key: "amount", label: "Total harga" }],
    sort: "created",
    empty: { title: "Belum ada barang", body: "Susun isi hantaran per kotak, lalu centang yang sudah dibeli." },
  },
  {
    key: "survey-vendor",
    label: "Survey Vendor",
    noun: "kandidat",
    description: "Vendor yang sedang dipertimbangkan, sebelum diputuskan dipakai.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Nama vendor", placeholder: "Gedung Kartika" },
      { key: "category", label: "Jenis", options: VENDOR_TYPES },
      { key: "amount", label: "Perkiraan biaya" },
      { key: "date", label: "Tanggal survei" },
      { key: "contact", label: "Kontak" },
      { key: "link", label: "Link (Instagram, situs, katalog)" },
      { key: "note", label: "Catatan" },
    ],
    checkLabel: "Sudah disurvei",
    stats: [{ key: "count", label: "Kandidat" }, { key: "done", label: "Sudah disurvei" }],
    sort: "date",
    empty: { title: "Belum ada kandidat", body: "Catat vendor yang ingin didatangi, lengkap dengan tanggal survei dan perkiraan biayanya." },
  },
  {
    key: "vendor",
    label: "Vendor",
    noun: "vendor",
    description: "Semua pihak yang disewa, berikut harga dan sisa tagihannya.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Nama vendor", placeholder: "Dapur Ibu Sari" },
      { key: "category", label: "Jenis", options: VENDOR_TYPES },
      { key: "amount", label: "Harga" },
      { key: "amountPaid", label: "Sudah dibayar" },
      { key: "date", label: "Jatuh tempo pelunasan" },
      { key: "contact", label: "Kontak" },
      { key: "note", label: "Catatan" },
    ],
    stats: [
      { key: "count", label: "Vendor" },
      { key: "amount", label: "Total harga" },
      { key: "remaining", label: "Sisa tagihan" },
    ],
    sort: "date",
    empty: { title: "Belum ada vendor", body: "Simpan kontak, harga, dan status pembayaran semua vendor di satu tempat." },
  },
  {
    key: "hari-h",
    label: "Rundown Hari-H",
    noun: "acara",
    description: "Rundown jam per jam, supaya vendor dan kedua keluarga tahu urutan acaranya.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Acara", placeholder: "Akad nikah" },
      { key: "time", label: "Jam" },
      { key: "contact", label: "Penanggung jawab" },
      { key: "note", label: "Catatan" },
    ],
    stats: [{ key: "count", label: "Mata acara" }],
    sort: "time",
    empty: { title: "Rundown masih kosong", body: "Susun acaranya jam per jam supaya tidak ada yang bingung urutannya." },
  },
  {
    key: "musik",
    label: "Musik",
    noun: "lagu",
    description: "Lagu untuk tiap momen acara, siap diserahkan ke MC atau pemusik.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Judul lagu", placeholder: "Judul - penyanyi" },
      { key: "category", label: "Momen", options: ["Kedatangan", "Akad", "Masuk pelaminan", "Makan", "Hiburan", "Penutup"] },
      { key: "link", label: "Link lagu" },
      { key: "note", label: "Catatan" },
    ],
    stats: [{ key: "count", label: "Lagu" }],
    sort: "created",
    empty: { title: "Belum ada lagu", body: "Catat lagu yang diinginkan di tiap momen, berikut link-nya supaya mudah diputar." },
  },
  {
    key: "dokumen",
    label: "Dokumen",
    noun: "dokumen",
    description: "Link ke kontrak vendor, nota, dan bukti pembayaran, supaya mudah dicari lagi.",
    minPlan: "utama",
    fields: [
      { key: "title", label: "Nama dokumen", placeholder: "Kontrak katering" },
      { key: "category", label: "Jenis", options: ["Kontrak", "Nota", "Bukti pembayaran", "Berkas nikah", "Lainnya"] },
      { key: "link", label: "Link berkas (Google Drive, Dropbox, …)" },
      { key: "note", label: "Catatan" },
    ],
    stats: [{ key: "count", label: "Dokumen" }],
    sort: "created",
    empty: { title: "Belum ada dokumen", body: "Simpan link kontrak, nota, dan bukti pembayaran di satu tempat." },
  },
  {
    key: "moodboard",
    label: "Moodboard",
    noun: "referensi",
    description: "Referensi konsep hari pernikahan, per bagian, untuk dijelaskan ke vendor.",
    minPlan: "premium",
    fields: [
      { key: "title", label: "Judul referensi", placeholder: "Pelaminan serba putih" },
      { key: "category", label: "Bagian", options: ["Dekorasi", "Busana", "Riasan", "Bunga", "Suvenir", "Lainnya"] },
      { key: "link", label: "Link gambar" },
      { key: "note", label: "Catatan untuk vendor" },
    ],
    stats: [{ key: "count", label: "Referensi" }],
    sort: "created",
    empty: { title: "Belum ada referensi", body: "Kumpulkan gambar acuan per bagian dan beri catatan supaya vendor tidak perlu menebak." },
  },
];

export function getModule(key: string): ModuleDef | undefined {
  return MODULES.find((module) => module.key === key);
}

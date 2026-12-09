import type { SeedRow } from "./queries";

const DAY_MS = 86_400_000;
/** Dates are shown as Indonesian calendar days; WIB (UTC+7) covers most couples. */
const WIB_OFFSET_MS = 7 * 3_600_000;

/** The calendar day (`YYYY-MM-DD`, WIB) of an instant. */
export function toCalendarDay(ms: number): string {
  return new Date(ms + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

/** Today as a calendar day (WIB). */
export function todayDay(): string {
  return toCalendarDay(Date.now());
}

type Task = { title: string; category: string; daysBefore: number };

/**
 * The full checklist, from a year ahead to the weeks after the wedding.
 * `daysBefore` counts back from the wedding day; a negative value is a task
 * for after it.
 */
const CHECKLIST: readonly Task[] = [
  { title: "Tentukan budget pernikahan", category: "Administrasi", daysBefore: 365 },
  { title: "Sepakati pembagian biaya dengan kedua keluarga", category: "Keluarga & adat", daysBefore: 360 },
  { title: "Kunci tanggal dengan kedua keluarga", category: "Keluarga & adat", daysBefore: 350 },
  { title: "Tentukan konsep dan adat acara", category: "Acara", daysBefore: 345 },
  { title: "Tentukan perkiraan jumlah tamu", category: "Undangan & tamu", daysBefore: 340 },
  { title: "Buka tabungan khusus pernikahan", category: "Administrasi", daysBefore: 335 },
  { title: "Susun daftar tamu awal", category: "Undangan & tamu", daysBefore: 330 },
  { title: "Rencanakan acara lamaran", category: "Keluarga & adat", daysBefore: 320 },
  { title: "Survei tempat acara", category: "Venue & katering", daysBefore: 310 },
  { title: "Pesan tempat acara dan bayar DP", category: "Venue & katering", daysBefore: 290 },
  { title: "Tentukan wedding organizer atau panitia inti", category: "Acara", daysBefore: 280 },
  { title: "Survei katering dan jadwalkan test food", category: "Venue & katering", daysBefore: 250 },
  { title: "Pesan katering dan tentukan menu", category: "Venue & katering", daysBefore: 230 },
  { title: "Pesan fotografer dan videografer", category: "Dokumentasi", daysBefore: 225 },
  { title: "Pilih perias pengantin", category: "Rias & busana", daysBefore: 215 },
  { title: "Tentukan busana akad dan resepsi", category: "Rias & busana", daysBefore: 210 },
  { title: "Tentukan dekorasi dan pelaminan", category: "Acara", daysBefore: 200 },
  { title: "Tentukan penghulu, pemuka agama, atau petugas pencatat", category: "Administrasi", daysBefore: 190 },
  { title: "Mulai perawatan diri dan olahraga rutin", category: "Persiapan diri", daysBefore: 180 },
  { title: "Tentukan MC", category: "Acara", daysBefore: 150 },
  { title: "Tentukan hiburan (band, akustik, atau tari)", category: "Acara", daysBefore: 150 },
  { title: "Pesan sound system dan pencahayaan", category: "Acara", daysBefore: 140 },
  { title: "Tentukan seragam keluarga dan panitia", category: "Rias & busana", daysBefore: 135 },
  { title: "Beli cincin kawin", category: "Lainnya", daysBefore: 130 },
  { title: "Tentukan mahar atau mas kawin", category: "Keluarga & adat", daysBefore: 125 },
  { title: "Susun daftar seserahan", category: "Keluarga & adat", daysBefore: 120 },
  { title: "Pesan suvenir", category: "Lainnya", daysBefore: 120 },
  { title: "Rencanakan bulan madu", category: "Lainnya", daysBefore: 120 },
  { title: "Siapkan berkas nikah (KTP, KK, akta lahir, pas foto)", category: "Administrasi", daysBefore: 100 },
  { title: "Urus surat pengantar RT/RW dan kelurahan (N1, N2, N4)", category: "Administrasi", daysBefore: 95 },
  { title: "Urus surat rekomendasi atau numpang nikah bila beda domisili", category: "Administrasi", daysBefore: 90 },
  { title: "Daftarkan pernikahan ke KUA atau Dukcapil", category: "Administrasi", daysBefore: 85 },
  { title: "Periksa kesehatan pranikah dan imunisasi", category: "Persiapan diri", daysBefore: 85 },
  { title: "Ikuti bimbingan pranikah", category: "Persiapan diri", daysBefore: 75 },
  { title: "Foto prewedding", category: "Dokumentasi", daysBefore: 80 },
  { title: "Tentukan penerima tamu, pagar ayu, dan pagar bagus", category: "Acara", daysBefore: 75 },
  { title: "Pesan transportasi pengantin dan keluarga", category: "Lainnya", daysBefore: 70 },
  { title: "Pesan penginapan untuk keluarga dari luar kota", category: "Lainnya", daysBefore: 70 },
  { title: "Beli dan kemas seserahan", category: "Keluarga & adat", daysBefore: 60 },
  { title: "Siapkan mahar", category: "Keluarga & adat", daysBefore: 55 },
  { title: "Tentukan desain dan isi undangan digital", category: "Undangan & tamu", daysBefore: 55 },
  { title: "Lengkapi undangan digital (foto, cerita, lokasi, amplop)", category: "Undangan & tamu", daysBefore: 50 },
  { title: "Cetak undangan fisik untuk sesepuh bila perlu", category: "Undangan & tamu", daysBefore: 50 },
  { title: "Fitting busana pertama", category: "Rias & busana", daysBefore: 50 },
  { title: "Test makeup dengan perias", category: "Rias & busana", daysBefore: 45 },
  { title: "Susun daftar lagu dan permintaan khusus", category: "Acara", daysBefore: 45 },
  { title: "Susun daftar foto wajib untuk fotografer", category: "Dokumentasi", daysBefore: 40 },
  { title: "Finalkan daftar tamu", category: "Undangan & tamu", daysBefore: 40 },
  { title: "Sebarkan undangan ke tamu", category: "Undangan & tamu", daysBefore: 30 },
  { title: "Fitting busana terakhir pengantin dan keluarga", category: "Rias & busana", daysBefore: 25 },
  { title: "Technical meeting dengan semua vendor", category: "Acara", daysBefore: 21 },
  { title: "Susun rundown hari-H", category: "Acara", daysBefore: 21 },
  { title: "Bentuk panitia dan bagi tugasnya", category: "Acara", daysBefore: 21 },
  { title: "Tentukan saksi nikah dan wali", category: "Keluarga & adat", daysBefore: 21 },
  { title: "Atur denah tempat dan alur tamu", category: "Venue & katering", daysBefore: 18 },
  { title: "Siapkan buku tamu atau meja penerima tamu", category: "Undangan & tamu", daysBefore: 14 },
  { title: "Siapkan kotak amplop dan penjaganya", category: "Lainnya", daysBefore: 14 },
  { title: "Tagih RSVP yang belum menjawab", category: "Undangan & tamu", daysBefore: 14 },
  { title: "Kirim jumlah porsi akhir ke katering", category: "Venue & katering", daysBefore: 10 },
  { title: "Latihan ijab kabul atau janji nikah", category: "Persiapan diri", daysBefore: 10 },
  { title: "Konfirmasi terakhir ke semua vendor", category: "Venue & katering", daysBefore: 7 },
  { title: "Lunasi sisa pembayaran vendor", category: "Administrasi", daysBefore: 7 },
  { title: "Kirim pengingat ke tamu", category: "Undangan & tamu", daysBefore: 5 },
  { title: "Ambil busana dan cek kelengkapannya", category: "Rias & busana", daysBefore: 4 },
  { title: "Perawatan akhir (facial, rambut, kuku)", category: "Persiapan diri", daysBefore: 4 },
  { title: "Siapkan uang tunai dan amplop untuk vendor dan petugas", category: "Lainnya", daysBefore: 3 },
  { title: "Bagikan rundown dan kontak penting ke panitia", category: "Acara", daysBefore: 3 },
  { title: "Gladi bersih dengan keluarga dan panitia", category: "Acara", daysBefore: 2 },
  { title: "Siapkan tas hari-H (berkas, cincin, mahar, obat, alat jahit)", category: "Lainnya", daysBefore: 1 },
  { title: "Serahkan seserahan dan mahar ke penanggung jawab", category: "Keluarga & adat", daysBefore: 1 },
  { title: "Istirahat cukup dan tidur lebih awal", category: "Persiapan diri", daysBefore: 1 },
  { title: "Kembalikan busana dan barang sewaan", category: "Setelah acara", daysBefore: -2 },
  { title: "Hitung dan catat amplop dan hadiah", category: "Setelah acara", daysBefore: -3 },
  { title: "Ambil buku nikah atau akta perkawinan", category: "Setelah acara", daysBefore: -7 },
  { title: "Kirim ucapan terima kasih ke tamu dan panitia", category: "Setelah acara", daysBefore: -7 },
  { title: "Beri ulasan dan ucapan terima kasih ke vendor", category: "Setelah acara", daysBefore: -14 },
  { title: "Perbarui KTP dan buat KK baru", category: "Setelah acara", daysBefore: -30 },
  { title: "Pilih dan ambil hasil foto dan video", category: "Setelah acara", daysBefore: -45 },
];

function toRow(task: Task, weddingMs: number | null, today: string): SeedRow {
  if (weddingMs === null) return { title: task.title, category: task.category };
  const due = toCalendarDay(weddingMs - task.daysBefore * DAY_MS);
  return { title: task.title, category: task.category, date: due < today ? today : due };
}

/**
 * The checklist with deadlines counted from the wedding. A deadline that
 * already passed moves to today, so a close wedding does not open with a list
 * of overdue tasks; without a date the tasks carry no deadline.
 */
export function checklistSeed(weddingMs: number | null, nowMs: number): SeedRow[] {
  const today = toCalendarDay(nowMs);
  return CHECKLIST.map((task) => toRow(task, weddingMs, today));
}

/** The tasks of the full checklist an account does not have yet, compared by title. */
export function missingChecklist(existingTitles: readonly string[], weddingMs: number | null, nowMs: number): SeedRow[] {
  const have = new Set(existingTitles.map((title) => title.trim().toLowerCase()));
  const today = toCalendarDay(nowMs);
  return CHECKLIST.filter((task) => !have.has(task.title.toLowerCase())).map((task) => toRow(task, weddingMs, today));
}

const SESERAHAN: readonly [title: string, box: string][] = [
  ["Kebaya atau gaun", "Pakaian"],
  ["Kain batik", "Pakaian"],
  ["Sepatu", "Aksesoris"],
  ["Tas", "Aksesoris"],
  ["Perhiasan", "Aksesoris"],
  ["Perawatan wajah", "Perawatan"],
  ["Perawatan tubuh", "Perawatan"],
  ["Parfum", "Perawatan"],
  ["Alat rias", "Rias"],
  ["Perlengkapan ibadah", "Ibadah"],
];

/** How a total budget is typically spread, in percent. Adds up to 100. */
const BUDGET_SHARES: readonly [category: string, percent: number][] = [
  ["Venue", 15],
  ["Katering", 35],
  ["Dekorasi", 12],
  ["Rias & busana", 10],
  ["Dokumentasi", 10],
  ["Hiburan", 5],
  ["Undangan & suvenir", 5],
  ["Lainnya", 8],
];

/** A starting allocation of the couple's total budget, one row per part of the wedding. */
export function budgetSeed(total: number): SeedRow[] {
  return BUDGET_SHARES.map(([category, percent]) => ({
    title: category,
    category,
    amount: Math.round((total * percent) / 100),
  }));
}

export function seserahanSeed(): SeedRow[] {
  return SESERAHAN.map(([title, category]) => ({ title, category }));
}

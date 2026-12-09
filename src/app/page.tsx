import Link from "next/link";
import { ThemeThumb } from "@/components/templates/theme-thumb";
import { TierBadge } from "@/components/themes/tier-badge";
import { THEMES, getTheme } from "@/lib/themes/catalog";
import { ArrowDown, Check } from "lucide-react";
import { Brand } from "@/components/brand";
import {
  CalendarIcon, DocumentIcon, ExtrasIcon, GuestsIcon, HomeIcon, InviteIcon, MoneyIcon, MoodboardIcon,
  PackageIcon, PlanIcon, RundownIcon, SavingsIcon, SurveyIcon, VendorIcon, type NavIcon,
} from "@/components/app/nav-icons";
import { BudgetPhone, ChecklistPhone, DashboardPhone } from "@/components/landing/phone";
import { PLANS, PLAN_KEYS, discountPercent, formatRupiah } from "@/lib/plans/config";

const PLANNER = "/register";
const INVITATION = "/register?tujuan=undangan";

type Item = { icon: NavIcon; title: string; body: string; tag?: string };

const PILLARS = [
  { href: "#planner", title: "Planner Pernikahan", body: "Checklist, budget, vendor, dan rundown hari-H" },
  { href: "#undangan", title: "Undangan Digital", body: "50 tema, RSVP, galeri, dan amplop digital" },
  { href: "#dasbor", title: "Dasbor Tamu", body: "Kehadiran dan ucapan tercatat otomatis" },
];

/** One theme from each group but "dasar", plus the default, to show the range. */
const FEATURED_THEMES = ["classic", "jawa-gebyok", "peoni", "emas-hitam", "kartu-pos", "langit-malam"].map(getTheme);

const PLANNER_ITEMS: Item[] = [
  { icon: PlanIcon, title: "Checklist lengkap", body: "Puluhan tugas dari setahun sebelum acara sampai sesudahnya. Tenggatnya dihitung dari tanggal pernikahan." },
  { icon: CalendarIcon, title: "Kalender tenggat", body: "Semua tenggat tugas dan jatuh tempo pembayaran terlihat per bulan." },
  { icon: SurveyIcon, title: "Survey vendor", body: "Bandingkan calon vendor berdampingan sebelum memutuskan." },
  { icon: RundownIcon, title: "Rundown hari-H", body: "Susunan acara jam demi jam, supaya keluarga dan vendor memegang urutan yang sama." },
  { icon: MoodboardIcon, title: "Moodboard", body: "Kumpulkan referensi untuk menjelaskan konsep acara ke vendor.", tag: "Premium" },
];

const MONEY_ITEMS: Item[] = [
  { icon: MoneyIcon, title: "Budget per bagian", body: "Total budget dibagi ke venue, katering, dekorasi, dan lainnya. Yang sudah dibayar dan sisa tagihannya terlihat." },
  { icon: SavingsIcon, title: "Tabungan", body: "Catat setoran dan pantau jaraknya ke target." },
  { icon: VendorIcon, title: "Vendor dan kontak", body: "Nama, kontak, harga, dan sisa pelunasan tiap vendor di satu daftar." },
  { icon: DocumentIcon, title: "Dokumen", body: "Kontrak, kuitansi, dan berkas nikah tersimpan bersama rencananya." },
];

const SHARE_ITEMS: Item[] = [
  { icon: InviteIcon, title: "Link dengan nama tiap tamu", body: "Satu link untuk semua tamu, terbuka dengan nama masing-masing di sampulnya." },
  { icon: GuestsIcon, title: "RSVP dan ucapan", body: "Tamu mengisi kehadiran dan jumlah orang, lalu menulis ucapan di bawahnya." },
  { icon: PackageIcon, title: "Amplop digital", body: "Nomor rekening dengan tombol salin, tanpa tamu perlu mengetik ulang." },
  { icon: ExtrasIcon, title: "Galeri, peta, dan hitung mundur", body: "Foto prewedding, tautan peta lokasi, dan sisa waktu menuju akad dalam satu halaman." },
];

const DASHBOARD_ITEMS: Item[] = [
  { icon: HomeIcon, title: "Ringkasan di beranda", body: "Jumlah tamu, konfirmasi hadir, dan progres checklist terhitung begitu ada perubahan." },
  { icon: GuestsIcon, title: "Kabar terbaru dari tamu", body: "RSVP dan ucapan terbaru muncul di beranda, tanpa rekap manual." },
  { icon: PlanIcon, title: "Tugas berikutnya", body: "Tugas dengan tenggat terdekat selalu tampil paling atas." },
  { icon: InviteIcon, title: "Link yang tidak berubah", body: "Ganti tema, foto, atau jam acara kapan saja. Link yang sudah tersebar tetap sama." },
];

const FAQ = [
  {
    q: "Bisa dicoba sebelum bayar?",
    a: "Bisa. Setelah membuat akun, semua halaman terbuka untuk dilihat, lengkap dengan checklist yang sudah disusunkan. Menyimpan perubahan dan menerbitkan undangan terbuka setelah paket aktif.",
  },
  {
    q: "Bayarnya sekali atau setiap bulan?",
    a: "Sekali. Tidak ada langganan dan tidak ada perpanjangan otomatis; paket tetap aktif setelah hari pernikahan.",
  },
  {
    q: "Satu paket untuk berapa undangan?",
    a: "Satu paket berlaku untuk satu pernikahan dan satu undangan. Isi, tema, dan fotonya bisa diubah kapan saja tanpa mengganti link.",
  },
  {
    q: "Tamu perlu memasang aplikasi?",
    a: "Tidak. Undangan adalah halaman biasa yang terbuka di browser HP apa pun, dan tamu tidak perlu membuat akun.",
  },
  {
    q: "Bisa naik ke Premium belakangan?",
    a: "Bisa. Mulai dari Paket Utama, lalu ambil Premium dari halaman Paket saat Anda membutuhkan moodboard.",
  },
];

function Actions({ className }: { className: string }) {
  return (
    <div className={className}>
      <Link href={PLANNER} className="btn btn--solid btn--lg">Rencanakan pernikahan</Link>
      <Link href={INVITATION} className="btn btn--outline btn--lg">Buat undangan</Link>
    </div>
  );
}

function ItemList({ items, grid }: { items: Item[]; grid?: boolean }) {
  return (
    <ul className={grid ? "lp-items lp-items--grid" : "lp-items"}>
      {items.map((item) => (
        <li key={item.title}>
          <span className="lp-items__icon"><item.icon size={22} /></span>
          <div>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
            {item.tag && <small>{item.tag}</small>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  const entry = PLANS.utama;
  return (
    <div className="landing">
      <header className="landing__bar">
        <Brand />
        <nav className="landing__links" aria-label="Bagian halaman">
          <a href="#planner">Planner</a>
          <a href="#undangan">Undangan</a>
          <a href="#dasbor">Dasbor</a>
          <a href="#harga">Harga</a>
        </nav>
        <nav className="landing__nav">
          <Link href="/login" className="btn btn--soft">Masuk</Link>
          <Link href={PLANNER} className="btn btn--solid">Buat akun gratis</Link>
        </nav>
      </header>

      <main>
        <section className="shell hero">
          <div>
            <h1 className="hero__title">
              Rencanakan pernikahan <span>sampai undangannya tersebar</span>
            </h1>
            <p className="hero__lede">
              Dari budget pertama, checklist persiapan, sampai undangan yang menyapa tiap tamu dengan namanya.
              Semuanya dari satu tempat.
            </p>
            <Actions className="hero__actions" />
            <ol className="lp-pillars">
              {PILLARS.map((pillar, index) => (
                <li key={pillar.href}>
                  <a href={pillar.href}>
                    <span className="lp-pillars__no">0{index + 1}</span>
                    <span className="lp-pillars__text">
                      <strong>{pillar.title}</strong>
                      <small>{pillar.body}</small>
                    </span>
                    <ArrowDown size={18} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ol>
            <p className="hero__login">
              <Link href="/login">Saya sudah punya akun</Link>
            </p>
          </div>
          <div className="lp-stage lp-stage--hero">
            <DashboardPhone />
            <p className="lp-stat">
              <strong>{formatRupiah(entry.price)}</strong>
              <span>sekali bayar, tanpa langganan</span>
            </p>
          </div>
        </section>

        <section className="shell section lp-center">
          <p className="lp-eyebrow">Tema undangan</p>
          <h2 className="lp-title">{THEMES.length} tema undangan, <em>ganti kapan saja</em></h2>
          <p className="section__lede">
            Dari adat Jawa sampai kartu pos. 10 tema dasar termasuk Paket Utama, 40 lainnya dengan Premium. Menggantinya
            tidak mengubah isi maupun link undangan.
          </p>
          <ul className="tema-grid lp-themes">
            {FEATURED_THEMES.map((theme) => (
              <li key={theme.id}>
                <Link href={`/tema/${theme.id}`} className="tema-card">
                  <ThemeThumb theme={theme} />
                  <span className="tema-card__name">
                    {theme.name}
                    <TierBadge tier={theme.tier} />
                  </span>
                  <span className="tema-card__note">{theme.note}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/tema" className="btn btn--soft btn--lg lp-themes__all">Lihat semua {THEMES.length} tema</Link>
        </section>

        <section id="planner" className="shell lp-split">
          <div className="lp-stage"><ChecklistPhone /></div>
          <div>
            <p className="lp-eyebrow">Planner pernikahan</p>
            <h2 className="lp-title">Selalu tahu <em>langkah</em> <b>berikutnya</b></h2>
            <p className="section__lede">
              Checklist disusunkan begitu tanggal pernikahan diisi. Tinggal centang, ubah, atau hapus yang tidak perlu.
              Semuanya termasuk Paket Utama, kecuali yang bertanda Premium.
            </p>
            <ItemList items={PLANNER_ITEMS} />
          </div>
        </section>

        <section className="shell lp-split lp-split--flip">
          <div className="lp-stage lp-stage--warm"><BudgetPhone /></div>
          <div>
            <p className="lp-eyebrow">Biaya dan vendor</p>
            <h2 className="lp-title">Setiap rupiah <em>ada</em> <b>catatannya</b></h2>
            <p className="section__lede">
              Budget ditanyakan saat mendaftar, lalu langsung dibagi ke tiap bagian sebagai titik awal.
            </p>
            <ItemList items={MONEY_ITEMS} />
          </div>
        </section>

        <section id="undangan" className="shell lp-split">
          <figure className="lp-shot">
            <video
              aria-label="Halaman undangan Rafi Pratama dan Dinda Kirana yang sama dibuka lewat link tiga tamu; baris Kepada Yth. berganti dari Bapak Hartono, Ibu Ratna Sari, ke Budi Santoso, lalu halaman digulir sampai acara dan amplop digital."
              poster="/landing/undangan-nama-tamu.jpg"
              width={720}
              height={900}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
            >
              <source src="/landing/undangan-nama-tamu.webm" type="video/webm" />
              <source src="/landing/undangan-nama-tamu.mp4" type="video/mp4" />
            </video>
            <figcaption>Layar di dalam ponsel adalah halaman undangan asli, dibuka lewat link tiga tamu.</figcaption>
          </figure>
          <div>
            <p className="lp-eyebrow">Undangan digital</p>
            <h2 className="lp-title">Sebar ke tamu <em>dengan</em> <b>namanya</b></h2>
            <p className="section__lede">Satu undangan, satu link per tamu. Nama di baris Kepada Yth. mengikuti link yang dibuka.</p>
            <ItemList items={SHARE_ITEMS} />
          </div>
        </section>

        <section id="dasbor" className="shell section lp-board">
          <div>
            <p className="lp-eyebrow">Dasbor</p>
            <h2 className="lp-title">Pantau semuanya dari <em>satu</em> <b>dasbor</b></h2>
            <p className="section__lede">Persiapan, tamu, dan undangan terangkum di satu halaman, dari HP maupun laptop.</p>
          </div>
          <ItemList items={DASHBOARD_ITEMS} grid />
        </section>

        <section id="harga" className="shell section lp-center">
          <p className="lp-eyebrow">Daftar harga</p>
          <h2 className="lp-title">Sekali bayar, <em>sampai</em> <b>hari pernikahan</b></h2>
          <p className="section__lede">Daftar dan lihat semua halaman tanpa bayar. Pilih paket saat Anda siap.</p>
          <ul className="plans">
            {PLAN_KEYS.map((key) => {
              const info = PLANS[key];
              return (
                <li key={key} className="plan">
                  <h3>{info.label}</h3>
                  <p className="plan__tagline">{info.tagline}</p>
                  <p className="paywall__price">
                    <strong>{formatRupiah(info.price)}</strong>
                    <span>sekali bayar</span>
                    <s>{formatRupiah(info.wasPrice)}</s>
                    <em>Hemat {discountPercent(info)}%</em>
                  </p>
                  <ul className="paywall__perks">
                    {info.perks.map((perk) => (
                      <li key={perk}>
                        <Check size={15} strokeWidth={2.6} aria-hidden="true" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={PLANNER} className="btn btn--solid btn--lg btn--block">Mulai dengan {info.label}</Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="shell section lp-faq">
          <h2 className="lp-title">Yang sering <em>ditanyakan</em></h2>
          <div>
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="shell">
          <div className="closing">
            <h2>Mulai dari tanggalnya, sisanya disusun pelan-pelan</h2>
            <p>Buat akun, lalu mulai dari yang Anda butuhkan lebih dulu: rencananya atau undangannya.</p>
            <Actions className="closing__actions" />
          </div>
        </section>
      </main>

      <footer className="landing__foot">
        <div className="shell lp-foot">
          <div>
            <Brand />
            <p>Planner pernikahan dan undangan digital dengan link personal untuk setiap tamu.</p>
          </div>
          <nav aria-label="Tautan kaki halaman">
            <Link href={PLANNER}>Rencanakan pernikahan</Link>
            <Link href={INVITATION}>Buat undangan</Link>
            <Link href="/tema">Tema undangan</Link>
            <Link href="/login">Masuk ke dashboard</Link>
          </nav>
        </div>
        <div className="foot-note">
          <span>© {new Date().getFullYear()} Teman Undangan</span>
          <span>temanundangan.portolabs.id</span>
        </div>
      </footer>
    </div>
  );
}

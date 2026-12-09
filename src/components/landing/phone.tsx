import { GuestsIcon, HomeIcon, MoneyIcon, MoreIcon, PlanIcon } from "@/components/app/nav-icons";

/**
 * A phone showing one screen of the app, drawn in markup so it stays sharp and
 * follows the brand colours. Purely illustrative: hidden from screen readers.
 */
function Phone({ active, children }: { active: string; children: React.ReactNode }) {
  const bar = [
    { label: "Dasbor", icon: HomeIcon },
    { label: "Tamu", icon: GuestsIcon },
    { label: "Planner", icon: PlanIcon },
    { label: "Biaya", icon: MoneyIcon },
    { label: "Lainnya", icon: MoreIcon },
  ];
  return (
    <div className="phone" aria-hidden="true">
      <span className="phone__notch" />
      <div className="phone__screen">{children}</div>
      <ul className="phone__bar">
        {bar.map((entry) => (
          <li key={entry.label} className={entry.label === active ? "is-active" : undefined}>
            <entry.icon size={16} />
            {entry.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DashboardPhone() {
  return (
    <Phone active="Dasbor">
      <div className="phone__banner">
        <small>Selamat datang,</small>
        <strong>Dinda &amp; Rafi</strong>
        <span>12 Sep 2027 · 212 hari lagi</span>
      </div>
      <ul className="phone__tiles">
        <li><small>Checklist</small><strong>36/78</strong></li>
        <li><small>Tamu</small><strong>240</strong></li>
        <li><small>Dialokasikan</small><strong>Rp120jt</strong></li>
        <li><small>Konfirmasi hadir</small><strong>168</strong></li>
      </ul>
      <div className="phone__progress">
        <p><span>Persiapan</span><small>46%</small></p>
        <i />
      </div>
      <p className="phone__label">Berikutnya</p>
      <ul className="phone__rows">
        <li><span>Pesan katering dan tentukan menu</span><small>25 Jan</small></li>
        <li><span>Foto prewedding</span><small>24 Jun</small></li>
        <li><span>Sebarkan undangan ke tamu</span><small>13 Agu</small></li>
        <li><span>Lunasi sisa pembayaran vendor</span><small>29 Agu</small></li>
        <li><span>Gladi bersih bersama keluarga</span><small>10 Sep</small></li>
      </ul>
    </Phone>
  );
}

export function ChecklistPhone() {
  const tasks = [
    { title: "Tentukan budget pernikahan", due: "Selesai", done: true },
    { title: "Kunci tanggal dengan kedua keluarga", due: "Selesai", done: true },
    { title: "Pesan tempat acara dan bayar DP", due: "26 Nov" },
    { title: "Pesan katering dan tentukan menu", due: "25 Jan" },
    { title: "Pesan fotografer dan videografer", due: "30 Jan" },
    { title: "Daftarkan pernikahan ke KUA", due: "19 Jun" },
    { title: "Foto prewedding", due: "24 Jun" },
    { title: "Cetak dan pesan suvenir", due: "14 Jul" },
    { title: "Sebarkan undangan ke tamu", due: "13 Agu" },
  ];
  return (
    <Phone active="Planner">
      <p className="phone__title">Checklist</p>
      <p className="phone__label">Administrasi · Venue &amp; katering</p>
      <ul className="phone__rows phone__rows--check">
        {tasks.map((task) => (
          <li key={task.title} className={task.done ? "is-done" : undefined}>
            <i />
            <span>{task.title}</span>
            <small>{task.due}</small>
          </li>
        ))}
      </ul>
    </Phone>
  );
}

export function BudgetPhone() {
  const rows = [
    { title: "Katering", amount: "Rp42jt", paid: 50 },
    { title: "Venue", amount: "Rp18jt", paid: 100 },
    { title: "Dekorasi", amount: "Rp14jt", paid: 30 },
    { title: "Rias & busana", amount: "Rp12jt", paid: 0 },
    { title: "Dokumentasi", amount: "Rp12jt", paid: 40 },
    { title: "Hiburan", amount: "Rp6jt", paid: 0 },
    { title: "Undangan & suvenir", amount: "Rp6jt", paid: 100 },
    { title: "Lainnya", amount: "Rp10jt", paid: 20 },
  ];
  return (
    <Phone active="Biaya">
      <p className="phone__title">Budget</p>
      <ul className="phone__tiles">
        <li><small>Dialokasikan</small><strong>Rp120jt</strong></li>
        <li><small>Sisa tagihan</small><strong>Rp71jt</strong></li>
      </ul>
      <ul className="phone__rows phone__rows--bars">
        {rows.map((row) => (
          <li key={row.title}>
            <span>{row.title}</span>
            <small>{row.amount}</small>
            <b style={{ width: `${row.paid}%` }} />
          </li>
        ))}
      </ul>
    </Phone>
  );
}


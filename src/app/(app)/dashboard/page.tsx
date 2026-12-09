import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight, CircleCheck, ClipboardList, ExternalLink, Eye, Link2, Lock, Pencil, Users, Wallet, type LucideIcon,
} from "lucide-react";
import { requireUser } from "@/lib/auth/server";
import { listInvitations } from "@/lib/invitations/queries";
import { PLANS, formatRupiah } from "@/lib/plans/config";
import { getPlan } from "@/lib/plans/queries";
import { computeStats, formatDay } from "@/lib/planner/items";
import { countdownLabel, nextTasks } from "@/lib/planner/overview";
import { listAllItems } from "@/lib/planner/queries";
import { toCalendarDay, todayDay } from "@/lib/planner/seeds";
import { listRsvps } from "@/lib/rsvp/actions";

const ATTENDANCE = { yes: "Hadir", maybe: "Mungkin", no: "Tidak hadir" } as const;

/** "Kel. Bpk. Hartono" → "KB": the first letters of the first two words. */
function initials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
}

export default async function DashboardPage() {
  const user = await requireUser();
  const [invitation] = await listInvitations(user.id);
  // Nothing set up yet: send first-timers through the onboarding wizard.
  if (!invitation) redirect("/onboarding");

  const [items, plan, rsvps] = await Promise.all([
    listAllItems(user.id),
    getPlan(user.id),
    listRsvps(user.id, invitation.id),
  ]);

  const of = (module: string) => computeStats(items.filter((item) => item.module === module));
  const checklist = of("checklist");
  const budget = of("budget");
  const guests = of("tamu");
  const attending = rsvps.filter((rsvp) => rsvp.attendance === "yes").reduce((sum, rsvp) => sum + rsvp.headcount, 0);

  const weddingDay = invitation.akadAt ? toCalendarDay(invitation.akadAt) : null;
  const upcoming = nextTasks(items, 5);
  const latest = [...rsvps].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);
  const isPublished = invitation.status === "published";
  const facts = [weddingDay ? formatDay(weddingDay) : "", invitation.venueName, countdownLabel(weddingDay, todayDay())];

  const cards: { href: string; icon: LucideIcon; label: string; value: string; note: string }[] = [
    { href: `/builder/${invitation.id}/rsvps`, icon: CircleCheck, label: "Konfirmasi hadir", value: String(attending), note: `${rsvps.length} respons` },
    { href: "/dashboard/tamu", icon: Users, label: "Tamu", value: String(guests.count), note: `${guests.amount} kursi` },
    { href: "/dashboard/checklist", icon: ClipboardList, label: "Checklist", value: `${checklist.done}/${checklist.count}`, note: "tugas selesai" },
    { href: "/dashboard/budget", icon: Wallet, label: "Dialokasikan", value: formatRupiah(budget.amount), note: `dibayar ${formatRupiah(budget.paid)}` },
  ];

  return (
    <>
      <header className="welcome">
        <div className="welcome__top">
          <div>
            <p className="welcome__eyebrow">Selamat datang,</p>
            <h1 className="welcome__names">{invitation.groomName} &amp; {invitation.brideName}</h1>
            <p className="welcome__facts">{facts.filter(Boolean).join(" · ")}</p>
          </div>
          <p className="welcome__plan">{plan ? PLANS[plan].label : "Gratis"}</p>
        </div>
        <div className="welcome__bottom">
          <p className="welcome__link">
            <Link2 size={15} aria-hidden="true" />
            <span>/u/{invitation.slug}</span>
            <em>{isPublished ? "Terbit" : "Draf"}</em>
            {isPublished && (
              <a href={`/u/${invitation.slug}`} target="_blank" rel="noreferrer" aria-label="Buka undangan">
                <ExternalLink size={15} />
              </a>
            )}
          </p>
          {plan ? (
            <Link href={`/preview/${invitation.id}`} target="_blank" className="welcome__btn welcome__btn--solid">
              <Eye size={15} aria-hidden="true" /> Pratinjau
            </Link>
          ) : (
            // The preview needs a package: the button leads to the packages instead.
            <Link href="/dashboard/paket" className="welcome__btn welcome__btn--solid">
              <Lock size={15} aria-hidden="true" /> Pratinjau
            </Link>
          )}
          <Link href={`/builder/${invitation.id}`} className="welcome__btn">
            <Pencil size={15} aria-hidden="true" /> Buka builder
          </Link>
        </div>
      </header>

      {!plan && (
        <section className="promo" aria-label="Paket">
          <div>
            <h2>Anda sedang melihat-lihat</h2>
            <p>
              Semua halaman bisa dibuka. Menyimpan, menerbitkan undangan, dan mengisi perencanaan terbuka setelah
              paket aktif, mulai {formatRupiah(PLANS.utama.price)} sekali bayar.
            </p>
          </div>
          <Link href="/dashboard/paket" className="btn btn--solid">Lihat paket</Link>
        </section>
      )}

      <ul className="home-cards">
        {cards.map((card) => (
          <li key={card.label}>
            <Link href={card.href}>
              <span className="home-cards__icon"><card.icon size={18} aria-hidden="true" /></span>
              <span className="home-cards__label">{card.label}</span>
              <strong>{card.value}</strong>
              <span className="home-cards__note">{card.note}</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="feed">
        <div className="feed__head">
          <h2>Berikutnya</h2>
          <Link href="/dashboard/checklist">Semua checklist <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="feed__empty">Tidak ada tugas yang menunggu.</p>
        ) : (
          <ul className="feed__list feed__list--tasks">
            {upcoming.map((task) => (
              <li key={task.id}>
                <div>
                  <p className="feed__name">{task.title}</p>
                  <p className="feed__meta">{task.category}</p>
                </div>
                {task.date && <p className="feed__date">{formatDay(task.date)}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="feed">
        <div className="feed__head">
          <h2>Kabar terbaru dari tamu</h2>
          <Link href={`/builder/${invitation.id}/rsvps`}>Lihat semua <ArrowRight size={14} aria-hidden="true" /></Link>
        </div>
        {latest.length === 0 ? (
          <p className="feed__empty">Belum ada kabar. Konfirmasi dan ucapan tamu muncul di sini setelah undangan disebar.</p>
        ) : (
          <ul className="feed__list">
            {latest.map((rsvp) => (
              <li key={rsvp.id}>
                <span className="feed__avatar" aria-hidden="true">{initials(rsvp.guestName)}</span>
                <div>
                  <p className="feed__name">{rsvp.guestName}</p>
                  <p className="feed__meta">{rsvp.message || formatDay(toCalendarDay(rsvp.createdAt))}</p>
                </div>
                <p className={`feed__pill feed__pill--${rsvp.attendance}`}>
                  {ATTENDANCE[rsvp.attendance]}{rsvp.attendance === "yes" ? ` · ${rsvp.headcount}` : ""}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

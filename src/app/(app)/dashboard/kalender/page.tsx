import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/server";
import { listInvitations } from "@/lib/invitations/queries";
import { formatDay } from "@/lib/planner/items";
import { monthLabel, upcomingEvents, type CalendarEvent } from "@/lib/planner/overview";
import { listAllItems } from "@/lib/planner/queries";
import { todayDay } from "@/lib/planner/seeds";

export const metadata: Metadata = { title: "Kalender" };

function byMonth(events: CalendarEvent[]): [month: string, rows: CalendarEvent[]][] {
  const months = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const label = monthLabel(event.day);
    months.set(label, [...(months.get(label) ?? []), event]);
  }
  return [...months];
}

export default async function CalendarPage() {
  const user = await requireUser();
  const [[invitation], items] = await Promise.all([listInvitations(user.id), listAllItems(user.id)]);
  const events = upcomingEvents(invitation, items, todayDay());

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Kalender</h1>
          <p>Hari pernikahan, tenggat checklist, jadwal survei, dan jatuh tempo pembayaran dalam satu urutan.</p>
        </div>
      </header>
      {events.length === 0 ? (
        <div className="board__empty">
          <h2>Belum ada agenda</h2>
          <p>Isi tanggal pernikahan atau beri tenggat pada checklist, lalu agendanya muncul di sini.</p>
        </div>
      ) : (
        byMonth(events).map(([month, rows]) => (
          <section key={month} className="board__group">
            <h2>{month}</h2>
            <ul>
              {rows.map((event) => (
                <li key={`${event.source}-${event.day}-${event.title}`} className="board__row">
                  <div className="board__main">
                    <p className="board__title">{event.title}</p>
                    <p className="board__meta">
                      {[formatDay(event.day), event.time, event.source].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <Link className="board__link" href={event.href}>Buka</Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}

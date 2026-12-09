import { Countdown } from "../countdown";
import type { InvitationView } from "@/lib/invitations/view-model";

export function Hero({ view, guest, ornament }: { view: InvitationView; guest?: string; ornament?: React.ReactNode }) {
  const target = view.akadAt ?? view.resepsiAt;
  return (
    <section className="inv-hero relative flex min-h-screen flex-col items-center justify-center gap-6 bg-cover bg-center px-6 text-center"
      style={view.coverUrl ? { backgroundImage: `url(${view.coverUrl})` } : undefined}>
      <div className="inv-hero__veil absolute inset-0 bg-white/70" />
      <div className="inv-hero__body relative z-10 flex flex-col items-center gap-6">
        <p className="inv-eyebrow tracking-[0.3em] uppercase text-sm">The Wedding Of</p>
        <h1 className="inv-names font-serif text-5xl">{view.coupleTitle}</h1>
        {ornament}
        {guest && <p className="inv-guest text-sm">Kepada Yth. <strong>{guest}</strong></p>}
        {target && <Countdown targetMs={target} />}
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import { Check } from "lucide-react";
import { requireUser } from "@/lib/auth/server";
import { PLANS, PLAN_KEYS, discountPercent, formatRupiah, planCovers } from "@/lib/plans/config";
import { getPendingOrder, getPlan } from "@/lib/plans/queries";
import { requestOrderAction } from "./actions";

export const metadata: Metadata = { title: "Paket" };

const NOTICES: Record<string, string> = {
  selesai: "Terima kasih. Paket aktif begitu pembayaran dikonfirmasi, biasanya dalam beberapa menit.",
  gagal: "Link pembayaran belum bisa dibuat. Coba lagi sebentar lagi.",
};

export default async function PlansPage({ searchParams }: { searchParams: Promise<{ bayar?: string }> }) {
  const user = await requireUser();
  const notice = NOTICES[(await searchParams).bayar ?? ""];
  const [plan, pending] = await Promise.all([getPlan(user.id), getPendingOrder(user.id)]);

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Pilih paketnya</h1>
          <p>Sekali bayar, tanpa langganan. Paket tetap aktif setelah hari pernikahan.</p>
        </div>
      </header>

      {notice && !plan && <p className="lock-note" role="alert">{notice}</p>}

      {pending && !pending.paymentUrl && (
        <p className="lock-note" role="status">
          Pesanan <strong>{PLANS[pending.plan].label}</strong> sedang menunggu konfirmasi pembayaran. Paket aktif
          setelah admin mengonfirmasinya.
        </p>
      )}
      {pending?.paymentUrl && (
        <p className="lock-note" role="status">
          Pesanan <strong>{PLANS[pending.plan].label}</strong> menunggu pembayaran. Paket aktif otomatis setelah
          pembayaran masuk. <a href={pending.paymentUrl}>Lanjutkan pembayaran</a>
        </p>
      )}

      <ul className="plans">
        {PLAN_KEYS.map((key) => {
          const info = PLANS[key];
          const owned = planCovers(plan, key);
          const waiting = pending?.plan === key;
          return (
            <li key={key} className={`plan ${owned ? "is-owned" : ""}`}>
              <h2>{info.label}</h2>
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
              {owned ? (
                <p className="plan__state">Paket aktif</p>
              ) : (
                <form action={requestOrderAction.bind(null, key)}>
                  {waiting && pending.paymentUrl ? (
                    <button type="submit" className="btn btn--solid btn--lg btn--block">Lanjutkan pembayaran</button>
                  ) : (
                    <button type="submit" className="btn btn--solid btn--lg btn--block" disabled={waiting}>
                      {waiting ? "Menunggu konfirmasi" : `Ambil ${info.label}`}
                    </button>
                  )}
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

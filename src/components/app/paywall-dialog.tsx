"use client";
import Link from "next/link";
import { Check } from "lucide-react";
import { PLANS, discountPercent, formatRupiah, type PlanKey } from "@/lib/plans/config";
import { Modal } from "./modal";

/**
 * Shown when someone who is still browsing for free tries to change something.
 * `feature` names what they just reached for, lowercase ("vendor", "undangan").
 */
export function PaywallDialog({
  feature, requiredPlan = "utama", onClose,
}: {
  feature: string;
  requiredPlan?: PlanKey;
  onClose: () => void;
}) {
  const plan = PLANS[requiredPlan];
  return (
    <Modal title={plan.label} onClose={onClose}>
      <p className="paywall__lede">Fitur {feature} terbuka begitu {plan.label} aktif.</p>
      <p className="paywall__price">
        <strong>{formatRupiah(plan.price)}</strong>
        <span>sekali bayar</span>
        <s>{formatRupiah(plan.wasPrice)}</s>
        <em>Hemat {discountPercent(plan)}%</em>
      </p>
      <ul className="paywall__perks">
        {plan.perks.map((perk) => (
          <li key={perk}>
            <Check size={15} strokeWidth={2.6} aria-hidden="true" />
            <span>{perk}</span>
          </li>
        ))}
      </ul>
      <Link href="/dashboard/paket" className="btn btn--solid btn--lg btn--block">Lihat paketnya</Link>
      <button type="button" className="paywall__later" onClick={onClose}>Nanti saja</button>
    </Modal>
  );
}

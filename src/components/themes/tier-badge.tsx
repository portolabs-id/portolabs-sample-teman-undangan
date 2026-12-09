import type { ThemeTier } from "@/lib/themes/catalog";

/** "Dasar" themes come with Paket Utama; "Premium" ones need Paket Premium. */
export function TierBadge({ tier }: { tier: ThemeTier }) {
  return tier === "premium" ? <span className="tier tier--premium">Premium</span> : <span className="tier">Dasar</span>;
}

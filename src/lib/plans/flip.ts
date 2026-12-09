import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PLANS, type PlanKey } from "./config";

/** Flip's test mode. Production is `https://bigflip.id/api`, set through `FLIP_API_URL`. */
const SANDBOX_URL = "https://bigflip.id/big_sandbox_api";
const BILL_LIFETIME_MS = 24 * 60 * 60 * 1000;
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export const FLIP_BILL_FAILED = "FLIP_BILL_FAILED";

/** How long a payment link stays usable; a pending order older than this gets a new link. */
export const PAYMENT_LINK_LIFETIME_MS = BILL_LIFETIME_MS - 60 * 60 * 1000;

/** Flip reads `expired_date` as "YYYY-MM-DD HH:mm" in WIB. */
export function flipDate(ms: number): string {
  return new Date(ms + WIB_OFFSET_MS).toISOString().slice(0, 16).replace("T", " ");
}

/** Payments go through Flip once its secret key is configured; without it orders wait for an admin. */
export async function flipEnabled(): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true });
  return Boolean(env.FLIP_SECRET_KEY);
}

/**
 * Creates a single-use Flip payment link for an order and returns its URL. The
 * buyer lands straight on the choice of payment method. The order id travels as
 * `reference_id`, which is how the callback finds the order again.
 */
export async function createBill(
  order: { id: string; plan: PlanKey },
  buyer: { name: string; email: string },
  nowMs: number,
): Promise<string> {
  const { env } = await getCloudflareContext({ async: true });
  const info = PLANS[order.plan];
  const response = await fetch(`${env.FLIP_API_URL || SANDBOX_URL}/v3/pwf/bill`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${env.FLIP_SECRET_KEY}:`)}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      title: `Teman Undangan ${info.label}`,
      type: "SINGLE",
      amount: info.price,
      step: "checkout_seamless",
      sender_name: buyer.name,
      sender_email: buyer.email,
      reference_id: order.id,
      expired_date: flipDate(nowMs + BILL_LIFETIME_MS),
      redirect_url: `${env.BETTER_AUTH_URL}/dashboard/paket?bayar=selesai`,
    }),
  });
  if (!response.ok) throw new Error(FLIP_BILL_FAILED);

  const bill = (await response.json()) as { link_url?: unknown };
  if (typeof bill.link_url !== "string" || !bill.link_url) throw new Error(FLIP_BILL_FAILED);
  // Flip answers with a bare host and path ("flip.id/…"): make it a link a browser can follow.
  return /^https?:\/\//.test(bill.link_url) ? bill.link_url : `https://${bill.link_url}`;
}

/** Whether a callback carries the validation token from the Flip dashboard. */
export async function isFlipToken(token: string): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true });
  return Boolean(env.FLIP_VALIDATION_TOKEN) && token === env.FLIP_VALIDATION_TOKEN;
}

"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth/server";
import { PLAN_KEYS } from "@/lib/plans/config";
import { PAYMENT_LINK_LIFETIME_MS, createBill, flipEnabled } from "@/lib/plans/flip";
import { getPendingOrder, requestOrder, setOrderPaymentUrl } from "@/lib/plans/queries";

/**
 * Opens (or changes) the account's pending order and sends the buyer to its
 * Flip payment link; Flip's callback then unlocks the package. Without Flip
 * configured the order simply waits for an admin to activate it.
 */
export async function requestOrderAction(plan: string) {
  const user = await requireUser();
  const key = z.enum(PLAN_KEYS).parse(plan);
  const now = Date.now();

  // Asking again for the same package continues the payment that is already open.
  const pending = await getPendingOrder(user.id);
  if (pending?.plan === key && pending.paymentUrl && now - pending.updatedAt < PAYMENT_LINK_LIFETIME_MS) {
    redirect(pending.paymentUrl);
  }

  const order = await requestOrder(user.id, key);
  revalidatePath("/dashboard/paket");
  if (!(await flipEnabled())) return;

  const url = await createBill(order, user, now).catch(() => null);
  if (!url) redirect("/dashboard/paket?bayar=gagal");
  await setOrderPaymentUrl(order.id, url);
  redirect(url);
}

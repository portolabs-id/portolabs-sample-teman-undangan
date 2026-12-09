"use server";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { isAdmin, markOrderPaid } from "@/lib/plans/queries";

/** Confirms a payment: the order becomes paid and the buyer's package unlocks. Admins only. */
export async function activateOrderAction(orderId: string) {
  const user = await requireUser();
  if (!(await isAdmin(user.email))) notFound();
  await markOrderPaid(orderId);
  revalidatePath("/admin");
}

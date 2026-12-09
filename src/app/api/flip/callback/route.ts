import { z } from "zod";
import { isFlipToken } from "@/lib/plans/flip";
import { markOrderPaid } from "@/lib/plans/queries";

const payment = z.object({
  status: z.string(),
  amount: z.coerce.number(),
  reference_id: z.string().min(1),
});

/**
 * Flip's "Accept Payment" callback: a form post with `data` (a JSON string) and
 * `token`. A successful payment unlocks the package of the order named by
 * `reference_id`. Flip retries on anything but a 200, so a payment that is not
 * ours to handle (failed, cancelled, unknown order) is still answered with 200.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form || !(await isFlipToken(String(form.get("token") ?? "")))) {
    return new Response("Forbidden", { status: 403 });
  }

  let data: unknown;
  try {
    data = JSON.parse(String(form.get("data")));
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const parsed = payment.safeParse(data);
  if (!parsed.success) return new Response("Bad request", { status: 400 });

  if (parsed.data.status === "SUCCESSFUL") {
    await markOrderPaid(parsed.data.reference_id, parsed.data.amount);
  }
  return new Response("OK");
}

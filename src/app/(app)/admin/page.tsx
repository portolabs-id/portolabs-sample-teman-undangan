import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { PLANS, formatRupiah } from "@/lib/plans/config";
import { isAdmin, listPendingOrders } from "@/lib/plans/queries";
import { formatDay } from "@/lib/planner/items";
import { toCalendarDay } from "@/lib/planner/seeds";
import { activateOrderAction } from "./actions";

export const metadata: Metadata = { title: "Admin: pesanan paket" };

// Not linked from anywhere: only the emails in ADMIN_EMAILS can open it, and
// everyone else gets the same 404 as for a page that does not exist.
export default async function AdminOrdersPage() {
  const user = await requireUser();
  if (!(await isAdmin(user.email))) notFound();
  const orders = await listPendingOrders();

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Pesanan paket</h1>
          <p>Aktifkan paket setelah pembayarannya Anda terima. Tindakan ini langsung membuka fitur untuk pembeli.</p>
        </div>
      </header>
      {orders.length === 0 ? (
        <div className="board__empty">
          <h2>Tidak ada pesanan menunggu</h2>
          <p>Pesanan baru muncul di sini begitu seseorang memilih paket.</p>
        </div>
      ) : (
        <section className="board__group">
          <ul>
            {orders.map((order) => (
              <li key={order.id} className="board__row">
                <div className="board__main">
                  <p className="board__title">{order.userName}</p>
                  <p className="board__meta">
                    {[order.userEmail, PLANS[order.plan].label, formatRupiah(PLANS[order.plan].price), formatDay(toCalendarDay(order.createdAt))]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <form action={activateOrderAction.bind(null, order.id)}>
                  <button type="submit" className="btn btn--solid">Aktifkan</button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { InvitationCard } from "@/components/dashboard/invitation-card";
import { requireUser } from "@/lib/auth/server";
import { listInvitations } from "@/lib/invitations/queries";
import { getPlan } from "@/lib/plans/queries";

export const metadata: Metadata = { title: "Undangan" };

export default async function InvitationsPage() {
  const user = await requireUser();
  const [invitations, plan] = await Promise.all([listInvitations(user.id), getPlan(user.id)]);
  const locked = !plan;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Undangan Saya</h1>
          <p>
            Undangan digital Anda: isi, pratinjau, lalu bagikan link-nya ke tiap tamu. Satu paket berlaku untuk satu
            undangan.
          </p>
        </div>
      </header>
      {locked && (
        <p className="lock-note">
          Anda sedang melihat-lihat. Menyimpan perubahan dan menerbitkan undangan terbuka setelah paket aktif.{" "}
          <Link href="/dashboard/paket">Lihat paketnya</Link>
        </p>
      )}
      <div className="inv-grid">
        {invitations.map((i) => (
          <InvitationCard
            key={i.id}
            locked={locked}
            inv={{ id: i.id, slug: i.slug, coupleTitle: `${i.groomName} & ${i.brideName}`, status: i.status }}
          />
        ))}
      </div>
    </>
  );
}

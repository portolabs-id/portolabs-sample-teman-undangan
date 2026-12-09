import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@/components/app/sign-out-button";
import { requireUser } from "@/lib/auth/server";
import { listInvitations } from "@/lib/invitations/queries";
import { PLANS } from "@/lib/plans/config";
import { getPlan } from "@/lib/plans/queries";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function SettingsPage() {
  const user = await requireUser();
  const [[invitation], plan] = await Promise.all([listInvitations(user.id), getPlan(user.id)]);

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Pengaturan</h1>
          <p>Akun, paket, dan data pernikahan Anda.</p>
        </div>
      </header>

      <section className="settings" aria-labelledby="settings-akun">
        <h2 id="settings-akun">Akun</h2>
        <dl>
          <div>
            <dt>Nama</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      </section>

      <section className="settings" aria-labelledby="settings-paket">
        <h2 id="settings-paket">Paket</h2>
        <dl>
          <div>
            <dt>Paket aktif</dt>
            <dd>{plan ? PLANS[plan].label : "Gratis (melihat-lihat)"}</dd>
          </div>
        </dl>
        {plan !== "premium" && (
          <Link href="/dashboard/paket" className="btn btn--soft">{plan ? "Naik ke Premium" : "Lihat paket"}</Link>
        )}
      </section>

      {invitation && (
        <section className="settings" aria-labelledby="settings-pernikahan">
          <h2 id="settings-pernikahan">Data pernikahan</h2>
          <dl>
            <div>
              <dt>Mempelai</dt>
              <dd>{invitation.groomName} &amp; {invitation.brideName}</dd>
            </div>
            <div>
              <dt>Link undangan</dt>
              <dd>/u/{invitation.slug}</dd>
            </div>
          </dl>
          <Link href={`/builder/${invitation.id}`} className="btn btn--soft">Ubah di builder</Link>
        </section>
      )}

      <section className="settings" aria-labelledby="settings-sesi">
        <h2 id="settings-sesi">Sesi</h2>
        <p>Keluar dari akun di perangkat ini.</p>
        <SignOutButton />
      </section>
    </>
  );
}

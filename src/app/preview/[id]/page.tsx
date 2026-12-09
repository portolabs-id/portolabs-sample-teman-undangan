import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { pickTemplate } from "@/components/templates/registry";
import { requireUser } from "@/lib/auth/server";
import { getDb } from "@/lib/db";
import { photos as photosTable } from "@/lib/db/schema";
import { getInvitationForOwner } from "@/lib/invitations/queries";
import { toInvitationView } from "@/lib/invitations/view-model";
import { getPlan } from "@/lib/plans/queries";

export const metadata: Metadata = { title: "Pratinjau undangan", robots: { index: false } };

/**
 * The owner's private look at an invitation, draft or published. It needs a
 * package: an account still browsing for free is sent to the packages. RSVP is
 * left out, since a preview must not collect answers.
 */
export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  if (!(await getPlan(user.id))) redirect("/dashboard/paket");
  const invitation = await getInvitationForOwner(user.id, id);
  if (!invitation) notFound();

  const db = await getDb();
  const photos = await db.select().from(photosTable).where(eq(photosTable.invitationId, id));
  const view = toInvitationView(invitation, photos);
  const Template = pickTemplate(view.template);

  return (
    <>
      <p className="preview-bar" role="note">Pratinjau. Hanya Anda yang bisa membuka halaman ini.</p>
      {/* pickTemplate returns a module-level component from the registry, so its identity is stable. */}
      {/* eslint-disable-next-line react-hooks/static-components */}
      <Template view={view} />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListPlus, Lock } from "lucide-react";
import { PlannerBoard } from "@/components/app/planner-board";
import { requireUser } from "@/lib/auth/server";
import { PLANS, planCovers } from "@/lib/plans/config";
import { getPlan } from "@/lib/plans/queries";
import { sortItems } from "@/lib/planner/items";
import { getModule } from "@/lib/planner/modules";
import { listItems } from "@/lib/planner/queries";
import { missingChecklist } from "@/lib/planner/seeds";
import { fillChecklistAction } from "./actions";

type Params = { params: Promise<{ module: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { module: key } = await params;
  return { title: getModule(key)?.label ?? "Tidak ditemukan" };
}

export default async function PlannerModulePage({ params }: Params) {
  const { module: key } = await params;
  const planner = getModule(key);
  if (!planner) notFound();

  const user = await requireUser();
  const [items, plan] = await Promise.all([listItems(user.id, planner.key), getPlan(user.id)]);
  const locked = !planCovers(plan, planner.minPlan);
  // Only the count matters here, so the tasks are compared without a wedding date.
  const missingTasks =
    planner.key === "checklist" ? missingChecklist(items.map((item) => item.title), null, 0).length : 0;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>{planner.label}</h1>
          <p>{planner.description}</p>
        </div>
        {locked && (
          <p className="lock-pill">
            <Lock size={13} strokeWidth={2.4} aria-hidden="true" />
            Terkunci
          </p>
        )}
      </header>
      {locked && (
        <p className="lock-note">
          Anda sedang melihat-lihat. Menambah dan mengubah {planner.label.toLowerCase()} terbuka setelah{" "}
          {PLANS[planner.minPlan].label} aktif. <Link href="/dashboard/paket">Lihat paketnya</Link>
        </p>
      )}
      {missingTasks > 0 && (
        <form action={fillChecklistAction} className="fill-note">
          <p>
            <strong>Checklist lengkap berisi {missingTasks} tugas lain</strong> yang belum ada di daftar Anda, dari
            setahun sebelum acara sampai urusan setelahnya.
          </p>
          <button type="submit" className="btn btn--soft">
            <ListPlus size={16} aria-hidden="true" style={{ marginRight: "0.4rem" }} />
            Tambahkan semuanya
          </button>
        </form>
      )}
      <PlannerBoard planner={planner} items={sortItems(items, planner.sort)} locked={locked} />
    </>
  );
}

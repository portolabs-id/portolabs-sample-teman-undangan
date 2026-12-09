"use server";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { requirePlan } from "@/lib/plans/queries";
import { parseItemForm } from "@/lib/planner/items";
import { getModule } from "@/lib/planner/modules";
import { listInvitations } from "@/lib/invitations/queries";
import { deleteItem, insertItems, listItems, setItemDone, updateItem } from "@/lib/planner/queries";
import { missingChecklist } from "@/lib/planner/seeds";

/** Every write to a planning module needs a package that covers it. */
async function authorize(moduleKey: string) {
  const user = await requireUser();
  const planner = getModule(moduleKey);
  if (!planner) notFound();
  await requirePlan(user.id, planner.minPlan);
  return { user, planner };
}

function revalidate(moduleKey: string) {
  revalidatePath(`/dashboard/${moduleKey}`);
  revalidatePath("/dashboard");
}

/** Creates a row when `id` is null, otherwise updates the caller's row with that id. */
export async function saveItemAction(moduleKey: string, id: string | null, formData: FormData) {
  const { user, planner } = await authorize(moduleKey);
  const input = parseItemForm(planner, formData);
  if (id) await updateItem(user.id, planner.key, id, input);
  else await insertItems(user.id, planner.key, [input]);
  revalidate(planner.key);
}

export async function toggleItemAction(moduleKey: string, id: string, done: boolean) {
  const { user, planner } = await authorize(moduleKey);
  await setItemDone(user.id, planner.key, id, done);
  revalidate(planner.key);
}

export async function deleteItemAction(moduleKey: string, id: string) {
  const { user, planner } = await authorize(moduleKey);
  await deleteItem(user.id, planner.key, id);
  revalidate(planner.key);
}

/**
 * Adds the tasks of the full checklist the account does not have yet. Like the
 * list made during onboarding, this is open to accounts without a package: it
 * only fills in the template, so they can see everything before buying.
 */
export async function fillChecklistAction() {
  const user = await requireUser();
  const [items, [invitation]] = await Promise.all([listItems(user.id, "checklist"), listInvitations(user.id)]);
  const weddingMs = invitation?.akadAt ?? invitation?.resepsiAt ?? null;
  await insertItems(user.id, "checklist", missingChecklist(items.map((item) => item.title), weddingMs, Date.now()));
  revalidatePath("/dashboard", "layout");
}

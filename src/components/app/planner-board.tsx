"use client";
import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { PlannerItem } from "@/lib/db/schema";
import { formatRupiah } from "@/lib/plans/config";
import { amountUnit, computeStats, formatDay, formatStat } from "@/lib/planner/items";
import type { FieldDef, ModuleDef } from "@/lib/planner/modules";
import { deleteItemAction, saveItemAction, toggleItemAction } from "@/app/(app)/dashboard/[module]/actions";
import { Modal } from "./modal";
import { PaywallDialog } from "./paywall-dialog";

type Props = {
  planner: ModuleDef;
  items: PlannerItem[];
  /** True while the account's package does not cover this module: everything is visible, nothing can change. */
  locked: boolean;
};

/** `null` closed, `"new"` adding, otherwise the row being edited. */
type Editing = null | "new" | PlannerItem;

function groupByCategory(items: PlannerItem[]): [category: string, rows: PlannerItem[]][] {
  const groups = new Map<string, PlannerItem[]>();
  for (const item of items) groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
  return [...groups];
}

function describe(planner: ModuleDef, item: PlannerItem): string[] {
  const unit = amountUnit(planner);
  const meta: string[] = [];
  if (item.time) meta.push(item.time);
  if (item.date) meta.push(formatDay(item.date));
  if (item.amount !== null) meta.push(unit ? `${item.amount} ${unit}` : formatRupiah(item.amount));
  if (item.amountPaid !== null) meta.push(`dibayar ${formatRupiah(item.amountPaid)}`);
  if (item.contact) meta.push(item.contact);
  return meta;
}

/**
 * The list every planning module shares: totals, rows grouped by category, and
 * a form to add or change a row. A locked board looks the same, but each action
 * opens the package dialog instead.
 */
export function PlannerBoard({ planner, items, locked }: Props) {
  const [editing, setEditing] = useState<Editing>(null);
  const [paywall, setPaywall] = useState(false);
  const [pending, startTransition] = useTransition();

  const stats = computeStats(items);
  const grouped = planner.fields.some((field) => field.key === "category");
  const groups: [string, PlannerItem[]][] = grouped ? groupByCategory(items) : [["", items]];

  /** Runs `action` for an account that may change things; otherwise shows the package dialog. */
  function guarded(action: () => void) {
    if (locked) setPaywall(true);
    else action();
  }

  function run(action: () => Promise<void>, failure: string, onSuccess?: () => void) {
    startTransition(async () => {
      try {
        await action();
        onSuccess?.();
      } catch {
        toast.error(failure);
      }
    });
  }

  return (
    <div className="board">
      <ul className="board__stats">
        {planner.stats.map((stat) => (
          <li key={stat.key}>
            <span>{stat.label}</span>
            <strong>{formatStat(planner, stat.key, stats)}</strong>
          </li>
        ))}
      </ul>

      <div className="board__bar">
        <button type="button" className="btn btn--solid" onClick={() => guarded(() => setEditing("new"))}>
          <Plus size={16} strokeWidth={2.6} aria-hidden="true" />
          Tambah {planner.noun}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="board__empty">
          <h2>{planner.empty.title}</h2>
          <p>{planner.empty.body}</p>
        </div>
      ) : (
        groups.map(([category, rows]) => (
          <section key={category} className="board__group">
            {grouped && <h2>{category || "Tanpa kategori"}</h2>}
            <ul>
              {rows.map((item) => (
                <li key={item.id} className={`board__row ${item.done ? "is-done" : ""}`}>
                  {planner.checkLabel && (
                    <input
                      type="checkbox"
                      checked={item.done}
                      disabled={pending}
                      aria-label={`${planner.checkLabel}: ${item.title}`}
                      onChange={() =>
                        guarded(() =>
                          run(() => toggleItemAction(planner.key, item.id, !item.done), "Gagal menyimpan, coba lagi."),
                        )
                      }
                    />
                  )}
                  <div className="board__main">
                    <p className="board__title">{item.title}</p>
                    {describe(planner, item).length > 0 && (
                      <p className="board__meta">{describe(planner, item).join(" · ")}</p>
                    )}
                    {item.note && <p className="board__note">{item.note}</p>}
                    {item.link && (
                      <a className="board__link" href={item.link} target="_blank" rel="noreferrer noopener">Buka link</a>
                    )}
                  </div>
                  <div className="board__actions">
                    <button type="button" aria-label={`Ubah ${item.title}`} onClick={() => guarded(() => setEditing(item))}>
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus ${item.title}`}
                      disabled={pending}
                      onClick={() =>
                        guarded(() => run(() => deleteItemAction(planner.key, item.id), "Gagal menghapus, coba lagi."))
                      }
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {editing && (
        <Modal
          title={editing === "new" ? `Tambah ${planner.noun}` : `Ubah ${planner.noun}`}
          onClose={() => setEditing(null)}
        >
          <form
            className="board__form"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              const id = editing === "new" ? null : editing.id;
              run(
                () => saveItemAction(planner.key, id, formData),
                "Gagal menyimpan. Periksa isiannya lalu coba lagi.",
                () => setEditing(null),
              );
            }}
          >
            {planner.fields.map((field, index) => (
              <FormField
                key={field.key}
                field={field}
                item={editing === "new" ? null : editing}
                autoFocus={index === 0}
              />
            ))}
            <button type="submit" className="btn btn--solid btn--block" disabled={pending}>
              {pending ? "Menyimpan…" : "Simpan"}
            </button>
          </form>
        </Modal>
      )}

      {paywall && (
        <PaywallDialog
          feature={planner.label.toLowerCase()}
          requiredPlan={planner.minPlan}
          onClose={() => setPaywall(false)}
        />
      )}
    </div>
  );
}

const INPUT_TYPE: Partial<Record<FieldDef["key"], string>> = { date: "date", time: "time", link: "url" };

function FormField({ field, item, autoFocus }: { field: FieldDef; item: PlannerItem | null; autoFocus: boolean }) {
  const id = `item-${field.key}`;
  const initial = item?.[field.key] ?? "";
  const common = { id, name: field.key, defaultValue: String(initial), placeholder: field.placeholder };

  let control: React.ReactNode;
  if (field.key === "note") {
    control = <textarea {...common} rows={3} maxLength={1000} />;
  } else if (field.options) {
    control = (
      <select id={id} name={field.key} defaultValue={String(initial)}>
        <option value="">Pilih…</option>
        {field.options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    );
  } else if (field.key === "amount" || field.key === "amountPaid") {
    control = <input {...common} inputMode="numeric" placeholder={field.unit ? "0" : "Rp"} />;
  } else {
    control = (
      <input
        {...common}
        type={INPUT_TYPE[field.key] ?? "text"}
        required={field.key === "title"}
        autoFocus={autoFocus}
      />
    );
  }

  return (
    <div className="field">
      <label htmlFor={id}>{field.label}</label>
      {control}
    </div>
  );
}

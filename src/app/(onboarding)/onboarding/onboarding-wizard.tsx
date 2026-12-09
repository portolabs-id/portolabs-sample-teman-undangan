"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { Brand } from "@/components/brand";
import { DatePicker, toIsoDate } from "@/components/onboarding/date-picker";
import { type OnboardingInput } from "@/lib/invitations/schema";
import { DEFAULT_THEME_ID, THEMES, getTheme, type Theme } from "@/lib/themes/catalog";
import { ThemeThumb } from "@/components/templates/theme-thumb";
import { TierBadge } from "@/components/themes/tier-badge";
import type { Goal } from "@/lib/onboarding/goal";
import { completeOnboardingAction } from "./actions";

const STEPS = [
  {
    key: "mempelai",
    label: "Mempelai",
    title: "Siapa yang menikah?",
    lede: "Nama ini tampil besar di undangan dan menjadi bagian dari link-nya.",
  },
  {
    key: "tanggal",
    label: "Tanggal",
    title: "Kapan hari bahagianya?",
    lede: "Belum pasti juga tidak apa-apa. Lewati dulu, tanggalnya bisa diisi nanti.",
  },
  {
    key: "tempat",
    label: "Tempat",
    title: "Di mana acaranya?",
    lede: "Tamu melihat nama tempat, alamat, dan tombol menuju peta.",
  },
  {
    key: "tema",
    label: "Tema",
    title: "Tampilannya seperti apa?",
    lede: "Bisa diganti kapan saja tanpa mengubah link undangan.",
  },
  {
    key: "amplop",
    label: "Amplop digital",
    title: "Mau menerima amplop digital?",
    lede: "Tamu melihat nomor rekening Anda dengan tombol salin.",
  },
  {
    key: "budget",
    label: "Budget",
    title: "Berapa budget pernikahannya?",
    lede: "Perkiraan saja. Kami bagi ke tiap bagian sebagai titik awal, dan semuanya bisa diubah nanti.",
  },
  {
    key: "checklist",
    label: "Checklist",
    title: "Checklist-nya mau disusunkan?",
    lede: "Tenggat tiap tugas dihitung mundur dari tanggal pernikahan yang tadi Anda pilih.",
  },
] as const;

type Draft = {
  groomName: string;
  brideName: string;
  date: string | null;
  akadTime: string;
  resepsiTime: string;
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  template: string;
  wantsGift: boolean;
  giftBankName: string;
  giftAccountNumber: string;
  giftAccountHolder: string;
  /** Digits only; empty when skipped. */
  budget: string;
  seedChecklist: boolean;
};

const EMPTY_DRAFT: Draft = {
  groomName: "",
  brideName: "",
  date: null,
  akadTime: "08:00",
  resepsiTime: "11:00",
  venueName: "",
  venueAddress: "",
  mapsUrl: "",
  template: DEFAULT_THEME_ID,
  wantsGift: false,
  giftBankName: "",
  giftAccountNumber: "",
  giftAccountHolder: "",
  budget: "",
  seedChecklist: true,
};

const BUDGET_PRESETS = [50_000_000, 100_000_000, 200_000_000, 300_000_000];
const THOUSANDS = new Intl.NumberFormat("id-ID");

/** "150000000" → "150.000.000"; an empty field stays empty. */
function groupDigits(digits: string): string {
  return digits ? THOUSANDS.format(Number(digits)) : "";
}

function todayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function isHttpUrl(value: string): boolean {
  try {
    return /^https?:$/.test(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** Local wall-clock date and time as epoch ms; null when the time was cleared. */
function toMs(date: string, time: string): number | null {
  const ms = new Date(`${date}T${time}`).getTime();
  return Number.isNaN(ms) ? null : ms;
}

const BASIC_THEMES = THEMES.filter((theme) => theme.tier === "dasar");

/** The basic themes, led by the one picked on `/tema` when that one is not among them. */
function pickerThemes(initial: string | undefined): Theme[] {
  if (!initial || BASIC_THEMES.some((theme) => theme.id === initial)) return BASIC_THEMES;
  return [getTheme(initial), ...BASIC_THEMES];
}

function firstWord(name: string): string {
  return name.trim().split(/\s+/)[0];
}

function buildPayload(draft: Draft): OnboardingInput {
  const gift = (value: string) => (draft.wantsGift && value.trim() ? value.trim() : null);
  return {
    template: draft.template,
    groomName: draft.groomName.trim(),
    groomParents: "",
    brideName: draft.brideName.trim(),
    brideParents: "",
    akadAt: draft.date ? toMs(draft.date, draft.akadTime) : null,
    resepsiAt: draft.date ? toMs(draft.date, draft.resepsiTime) : null,
    venueName: draft.venueName.trim(),
    venueAddress: draft.venueAddress.trim(),
    mapsUrl: draft.mapsUrl.trim() || null,
    giftBankName: gift(draft.giftBankName),
    giftAccountNumber: gift(draft.giftAccountNumber),
    giftAccountHolder: gift(draft.giftAccountHolder),
    seedChecklist: draft.seedChecklist,
    budget: Number(draft.budget) || null,
  };
}

/**
 * One question per screen, shown right after registering. Answers stay in
 * client state until the last step, where a single action creates the
 * invitation: nothing is written for someone who leaves halfway. It ends on
 * the dashboard, or in the builder for a visitor who came for the invitation.
 */
export function OnboardingWizard({ goal = "planner", initialTemplate }: { goal?: Goal; initialTemplate?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>({ ...EMPTY_DRAFT, template: initialTemplate ?? DEFAULT_THEME_ID });
  const [today] = useState(todayIso);
  const [pending, startTransition] = useTransition();

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const mapsUrlInvalid = draft.mapsUrl.trim() !== "" && !isHttpUrl(draft.mapsUrl.trim());
  const namesMissing = !draft.groomName.trim() || !draft.brideName.trim();
  const blocked =
    (current.key === "mempelai" && namesMissing) || (current.key === "tempat" && mapsUrlInvalid);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isLast) {
      setStep(step + 1);
      return;
    }
    startTransition(async () => {
      try {
        const { id } = await completeOnboardingAction(buildPayload(draft));
        router.push(goal === "undangan" ? `/builder/${id}` : "/dashboard");
      } catch {
        toast.error("Gagal membuat undangan, coba lagi.");
      }
    });
  }

  return (
    <div className="landing onb" data-step={current.key}>
      <form className="onb__form" onSubmit={onSubmit}>
        <Brand href="/onboarding" />

        <div
          className="onb__progress"
          role="progressbar"
          aria-label="Langkah pengisian"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={step + 1}
        >
          {STEPS.map((s, index) => (
            <span key={s.key} className={index <= step ? "is-done" : undefined} />
          ))}
        </div>

        <p className="onb__eyebrow">
          <strong>{current.label}</strong>
          {step + 1}/{STEPS.length}
        </p>
        <h1 className="onb__title">{current.title}</h1>
        <p className="onb__lede">{current.lede}</p>

        <div className="onb__body" key={current.key}>
          {current.key === "mempelai" && (
            <>
              <TextField id="groomName" label="Nama mempelai pria" value={draft.groomName} onChange={(v) => update("groomName", v)} autoComplete="off" maxLength={80} />
              <TextField id="brideName" label="Nama mempelai wanita" value={draft.brideName} onChange={(v) => update("brideName", v)} autoComplete="off" maxLength={80} />
            </>
          )}

          {current.key === "tanggal" && (
            <>
              <DatePicker value={draft.date} onChange={(v) => update("date", v)} today={today} />
              {draft.date && (
                <div className="onb__pair">
                  <TextField id="akadTime" label="Jam akad" type="time" value={draft.akadTime} onChange={(v) => update("akadTime", v)} />
                  <TextField id="resepsiTime" label="Jam resepsi" type="time" value={draft.resepsiTime} onChange={(v) => update("resepsiTime", v)} />
                </div>
              )}
            </>
          )}

          {current.key === "tempat" && (
            <>
              <TextField id="venueName" label="Nama tempat" value={draft.venueName} onChange={(v) => update("venueName", v)} placeholder="Gedung Kartika" maxLength={160} />
              <TextField id="venueAddress" label="Alamat" value={draft.venueAddress} onChange={(v) => update("venueAddress", v)} placeholder="Jl. Merdeka No. 10, Bandung" maxLength={400} />
              <TextField
                id="mapsUrl"
                label="Link Google Maps (opsional)"
                type="url"
                value={draft.mapsUrl}
                onChange={(v) => update("mapsUrl", v)}
                placeholder="https://maps.app.goo.gl/…"
                error={mapsUrlInvalid ? "Link harus diawali http:// atau https://" : undefined}
              />
            </>
          )}

          {current.key === "tema" && (
            <>
              <div className="template-picker template-picker--many">
                {pickerThemes(initialTemplate).map((theme) => (
                  <label key={theme.id} className={`template-option ${draft.template === theme.id ? "is-selected" : ""}`}>
                    <input
                      type="radio"
                      name="template"
                      value={theme.id}
                      checked={draft.template === theme.id}
                      onChange={() => update("template", theme.id)}
                    />
                    <ThemeThumb theme={theme} label={`${firstWord(draft.groomName)} & ${firstWord(draft.brideName)}`} />
                    <span className="template-option__name">
                      {theme.name}
                      <TierBadge tier={theme.tier} />
                    </span>
                    <span className="template-option__note">{theme.note}</span>
                  </label>
                ))}
              </div>
              <p className="template-option__more">
                Ada {THEMES.length} tema. Sisanya bisa dipilih nanti saat menyunting undangan.{" "}
                <a href="/tema" target="_blank" rel="noreferrer">Lihat semua tema</a>
              </p>
            </>
          )}

          {current.key === "amplop" && (
            <>
              <div className="choices">
                <Choice
                  name="wantsGift"
                  checked={!draft.wantsGift}
                  onSelect={() => update("wantsGift", false)}
                  title="Tidak dulu"
                  note="Undangan tampil tanpa bagian amplop. Bisa ditambahkan kapan saja."
                />
                <Choice
                  name="wantsGift"
                  checked={draft.wantsGift}
                  onSelect={() => update("wantsGift", true)}
                  title="Pakai amplop digital"
                  note="Tamu yang berhalangan hadir tetap bisa mengirim hadiah lewat transfer."
                />
              </div>
              {draft.wantsGift && (
                <>
                  <div className="onb__pair">
                    <TextField id="giftBankName" label="Bank" value={draft.giftBankName} onChange={(v) => update("giftBankName", v)} placeholder="BCA" maxLength={80} />
                    <TextField id="giftAccountNumber" label="No. rekening" value={draft.giftAccountNumber} onChange={(v) => update("giftAccountNumber", v)} inputMode="numeric" maxLength={60} />
                  </div>
                  <TextField id="giftAccountHolder" label="Atas nama" value={draft.giftAccountHolder} onChange={(v) => update("giftAccountHolder", v)} maxLength={120} />
                </>
              )}
            </>
          )}

          {current.key === "budget" && (
            <>
              <TextField
                id="budget"
                label="Perkiraan total budget (Rp)"
                value={groupDigits(draft.budget)}
                onChange={(v) => update("budget", v.replace(/\D/g, "").slice(0, 12))}
                inputMode="numeric"
                placeholder="100.000.000"
                autoComplete="off"
              />
              <div className="onb__chips">
                {BUDGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className={draft.budget === String(preset) ? "is-selected" : undefined}
                    onClick={() => update("budget", String(preset))}
                  >
                    {preset / 1_000_000} juta
                  </button>
                ))}
              </div>
            </>
          )}

          {current.key === "checklist" && (
            <div className="choices">
              <Choice
                name="seedChecklist"
                checked={draft.seedChecklist}
                onSelect={() => update("seedChecklist", true)}
                title="Bantu susunkan"
                note="Checklist persiapan dan daftar seserahan langsung terisi. Bisa diubah kapan saja."
              />
              <Choice
                name="seedChecklist"
                checked={!draft.seedChecklist}
                onSelect={() => update("seedChecklist", false)}
                title="Atur sendiri"
                note="Mulai dari kosong dan tentukan semuanya sendiri."
              />
            </div>
          )}
        </div>

        <div className="onb__bar">
          {step > 0 && (
            <button type="button" className="onb__back" onClick={() => setStep(step - 1)} disabled={pending}>
              <ChevronLeft size={18} />
              Kembali
            </button>
          )}
          <button type="submit" className="btn btn--solid btn--lg onb__next" disabled={blocked || pending}>
            {pending ? "Menyiapkan…" : isLast ? (goal === "undangan" ? "Lanjut ke undangan" : "Mulai rencanakan") : "Lanjut"}
          </button>
        </div>
      </form>
    </div>
  );
}

function TextField({
  id, label, value, onChange, error, ...input
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "value" | "onChange">) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...input}
      />
      {error && <p id={`${id}-error`} className="field__error">{error}</p>}
    </div>
  );
}

function Choice({
  name, checked, onSelect, title, note,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  note: string;
}) {
  return (
    <label className={`choice ${checked ? "is-selected" : ""}`}>
      <input type="radio" name={name} checked={checked} onChange={onSelect} />
      <span className="choice__dot" aria-hidden="true" />
      <strong>{title}</strong>
      <small>{note}</small>
    </label>
  );
}

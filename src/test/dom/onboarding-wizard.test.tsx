import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as navigation from "next/navigation";
import { toast } from "sonner";
import { completeOnboardingAction } from "@/app/(onboarding)/onboarding/actions";
import { OnboardingWizard } from "@/app/(onboarding)/onboarding/onboarding-wizard";

vi.mock("@/app/(onboarding)/onboarding/actions", () => ({
  completeOnboardingAction: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

type User = ReturnType<typeof userEvent.setup>;

function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

function heading(name: string) {
  return screen.getByRole("heading", { name });
}

async function next(user: User) {
  await user.click(screen.getByRole("button", { name: "Lanjut" }));
}

async function fillNames(user: User, groom = "Rafi Pratama", bride = "Dinda Kirana") {
  await user.type(screen.getByLabelText("Nama mempelai pria"), groom);
  await user.type(screen.getByLabelText("Nama mempelai wanita"), bride);
}

/** Names only, then straight through every optional step to the last one. */
async function skipToLastStep(user: User) {
  await fillNames(user);
  for (let i = 0; i < 6; i++) await next(user);
  expect(heading("Checklist-nya mau disusunkan?")).toBeInTheDocument();
}

describe("OnboardingWizard", () => {
  const push = vi.fn();

  beforeEach(() => {
    push.mockClear();
    vi.mocked(completeOnboardingAction).mockReset();
    vi.mocked(toast.error).mockClear();
    // Only the clock is faked, so the calendar opens on a known month while
    // user-event keeps its real timers.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 9, 10, 0, 0));
    vi.spyOn(navigation, "useRouter").mockReturnValue({
      push,
      replace: vi.fn(),
      refresh: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      prefetch: vi.fn(),
    } as unknown as ReturnType<typeof navigation.useRouter>);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("ends in the builder for a visitor who came for the invitation", async () => {
    const user = userEvent.setup();
    vi.mocked(completeOnboardingAction).mockResolvedValue({ id: "inv-9" });
    render(<OnboardingWizard goal="undangan" />);
    await skipToLastStep(user);

    await user.click(screen.getByRole("button", { name: "Lanjut ke undangan" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/builder/inv-9"));
  });

  it("starts on the couple step with progress 1 of 7 and no back button", () => {
    const { container } = render(<OnboardingWizard />);

    expect(heading("Siapa yang menikah?")).toBeInTheDocument();
    expect(screen.getByText("Mempelai")).toBeInTheDocument();
    expect(screen.getByText("1/7")).toBeInTheDocument();
    const progress = screen.getByRole("progressbar", { name: "Langkah pengisian" });
    expect(progress).toHaveAttribute("aria-valuenow", "1");
    expect(progress).toHaveAttribute("aria-valuemax", "7");
    expect(progress.querySelectorAll(".is-done")).toHaveLength(1);
    expect(container.querySelector(".onb")).toHaveAttribute("data-step", "mempelai");
    expect(screen.queryByRole("button", { name: "Kembali" })).not.toBeInTheDocument();
  });

  it("keeps Lanjut disabled until both names are filled, ignoring whitespace", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizard />);
    const lanjut = screen.getByRole("button", { name: "Lanjut" });
    expect(lanjut).toBeDisabled();

    await user.type(screen.getByLabelText("Nama mempelai pria"), "Rafi");
    expect(lanjut).toBeDisabled();

    await user.type(screen.getByLabelText("Nama mempelai wanita"), "   ");
    expect(lanjut).toBeDisabled();

    await user.type(screen.getByLabelText("Nama mempelai wanita"), "Dinda");
    expect(lanjut).toBeEnabled();
  });

  it("moves forward and back while keeping what was typed", async () => {
    const user = userEvent.setup();
    const { container } = render(<OnboardingWizard />);
    await fillNames(user);

    await next(user);

    expect(heading("Kapan hari bahagianya?")).toBeInTheDocument();
    expect(screen.getByText("2/7")).toBeInTheDocument();
    expect(container.querySelector(".onb")).toHaveAttribute("data-step", "tanggal");
    expect(screen.getByRole("progressbar").querySelectorAll(".is-done")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Kembali" }));

    expect(heading("Siapa yang menikah?")).toBeInTheDocument();
    expect(screen.getByLabelText("Nama mempelai pria")).toHaveValue("Rafi Pratama");
    expect(screen.getByLabelText("Nama mempelai wanita")).toHaveValue("Dinda Kirana");
  });

  it("shows the time fields only once a day is picked", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizard />);
    await fillNames(user);
    await next(user);

    expect(screen.getByRole("group", { name: "Desember 2026" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Jam akad")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Sabtu, 12 Desember 2026" }));

    expect(screen.getByLabelText("Jam akad")).toHaveValue("08:00");
    expect(screen.getByLabelText("Jam resepsi")).toHaveValue("11:00");

    await user.click(screen.getByRole("button", { name: "Sabtu, 12 Desember 2026" }));

    expect(screen.queryByLabelText("Jam akad")).not.toBeInTheDocument();
  });

  it("blocks the venue step while the maps link is not an http(s) URL", async () => {
    const user = userEvent.setup();
    render(<OnboardingWizard />);
    await fillNames(user);
    await next(user);
    await next(user);
    expect(heading("Di mana acaranya?")).toBeInTheDocument();
    const maps = screen.getByLabelText("Link Google Maps (opsional)");
    expect(maps).not.toHaveAttribute("aria-invalid");

    await user.type(maps, "maps punya saya");

    expect(screen.getByText("Link harus diawali http:// atau https://")).toBeInTheDocument();
    expect(maps).toHaveAttribute("aria-invalid", "true");
    expect(maps).toHaveAccessibleDescription("Link harus diawali http:// atau https://");
    expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();

    await user.clear(maps);
    await user.type(maps, "ftp://maps.example.com/x");
    expect(screen.getByRole("button", { name: "Lanjut" })).toBeDisabled();

    await user.clear(maps);
    await user.type(maps, "https://maps.app.goo.gl/abc");
    expect(screen.queryByText("Link harus diawali http:// atau https://")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Lanjut" })).toBeEnabled();
  });

  it("previews each theme with the couple's first names", async () => {
    const user = userEvent.setup();
    const { container } = render(<OnboardingWizard />);
    await fillNames(user);
    for (let i = 0; i < 3; i++) await next(user);

    expect(heading("Tampilannya seperti apa?")).toBeInTheDocument();
    const previews = [...container.querySelectorAll(".template-option .tu-thumb b")].map((p) => p.textContent);
    expect(previews).toEqual(Array(10).fill("Rafi & Dinda"));
    expect(container.querySelectorAll(".template-option .tier--premium")).toHaveLength(0);
    expect(screen.getByRole("link", { name: "Lihat semua tema" })).toHaveAttribute("href", "/tema");
    expect(screen.getByRole("radio", { name: /classic/i })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: /modern/i }));

    expect(screen.getByRole("radio", { name: /modern/i })).toBeChecked();
    expect(screen.getByRole("radio", { name: /modern/i }).closest("label")).toHaveClass("is-selected");
    expect(screen.getByRole("radio", { name: /classic/i }).closest("label")).not.toHaveClass("is-selected");
  });

  it("starts with the theme picked on /tema, adding it to the list when it is a Premium one", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<OnboardingWizard initialTemplate="kartu-pos" />);
    await fillNames(user);
    for (let i = 0; i < 3; i++) await next(user);

    expect(screen.getAllByRole("radio")).toHaveLength(11);
    expect(screen.getAllByRole("radio")[0]).toBe(screen.getByRole("radio", { name: /^Kartu Pos/ }));
    expect(screen.getByRole("radio", { name: /^Kartu Pos/ })).toBeChecked();
    unmount();

    render(<OnboardingWizard initialTemplate="melati" />);
    await fillNames(user);
    for (let i = 0; i < 3; i++) await next(user);
    expect(screen.getAllByRole("radio")).toHaveLength(10);
    expect(screen.getByRole("radio", { name: /^Melati/ })).toBeChecked();
  });

  it("creates a draft from the names alone when every optional step is skipped", async () => {
    const user = userEvent.setup();
    const pendingAction = deferred<{ id: string }>();
    vi.mocked(completeOnboardingAction).mockReturnValue(pendingAction.promise);
    render(<OnboardingWizard />);
    await skipToLastStep(user);
    expect(screen.getByRole("radio", { name: /Bantu susunkan/ })).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Mulai rencanakan" }));

    expect(await screen.findByRole("button", { name: "Menyiapkan…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Kembali" })).toBeDisabled();
    expect(completeOnboardingAction).toHaveBeenCalledWith({
      template: "classic",
      groomName: "Rafi Pratama",
      groomParents: "",
      brideName: "Dinda Kirana",
      brideParents: "",
      akadAt: null,
      resepsiAt: null,
      venueName: "",
      venueAddress: "",
      mapsUrl: null,
      giftBankName: null,
      giftAccountNumber: null,
      giftAccountHolder: null,
      seedChecklist: true,
      budget: null,
    });

    pendingAction.resolve({ id: "inv-1" });

    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("sends every answer, trimmed, with the event times in local time", async () => {
    const user = userEvent.setup();
    vi.mocked(completeOnboardingAction).mockResolvedValue({ id: "inv-2" });
    render(<OnboardingWizard />);

    await fillNames(user, "  Rafi Pratama ", " Dinda Kirana  ");
    await next(user);

    await user.click(screen.getByRole("button", { name: "Sabtu, 12 Desember 2026" }));
    await user.clear(screen.getByLabelText("Jam akad"));
    await user.type(screen.getByLabelText("Jam akad"), "09:30");
    // A cleared time leaves that event without a schedule instead of failing.
    await user.clear(screen.getByLabelText("Jam resepsi"));
    await next(user);

    await user.type(screen.getByLabelText("Nama tempat"), " Gedung Kartika ");
    await user.type(screen.getByLabelText("Alamat"), "Jl. Merdeka No. 10, Bandung");
    await user.type(screen.getByLabelText("Link Google Maps (opsional)"), "https://maps.app.goo.gl/abc");
    await next(user);

    await user.click(screen.getByRole("radio", { name: /floral/i }));
    await next(user);

    expect(heading("Mau menerima amplop digital?")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Tidak dulu/ })).toBeChecked();
    expect(screen.queryByLabelText("Bank")).not.toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /Pakai amplop digital/ }));
    await user.type(screen.getByLabelText("Bank"), "BCA");
    await user.type(screen.getByLabelText("No. rekening"), "1234567890");
    // "Atas nama" stays empty: it is sent as null, not as an empty string.
    await next(user);

    expect(heading("Berapa budget pernikahannya?")).toBeInTheDocument();
    const budget = screen.getByLabelText("Perkiraan total budget (Rp)");
    expect(budget).toHaveValue("");
    // Anything that is not a digit is dropped, and the rest is grouped by thousands.
    await user.type(budget, "Rp 150000000,-");
    expect(budget).toHaveValue("150.000.000");
    await next(user);

    await user.click(screen.getByRole("radio", { name: /Atur sendiri/ }));
    await user.click(screen.getByRole("button", { name: "Mulai rencanakan" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(completeOnboardingAction).toHaveBeenCalledWith({
      template: "floral",
      groomName: "Rafi Pratama",
      groomParents: "",
      brideName: "Dinda Kirana",
      brideParents: "",
      akadAt: new Date(2026, 11, 12, 9, 30).getTime(),
      resepsiAt: null,
      venueName: "Gedung Kartika",
      venueAddress: "Jl. Merdeka No. 10, Bandung",
      mapsUrl: "https://maps.app.goo.gl/abc",
      giftBankName: "BCA",
      giftAccountNumber: "1234567890",
      giftAccountHolder: null,
      seedChecklist: false,
      budget: 150_000_000,
    });
  });

  it("drops the bank details when the couple switches the envelope back off", async () => {
    const user = userEvent.setup();
    vi.mocked(completeOnboardingAction).mockResolvedValue({ id: "inv-3" });
    render(<OnboardingWizard />);
    await fillNames(user);
    for (let i = 0; i < 4; i++) await next(user);

    await user.click(screen.getByRole("radio", { name: /Pakai amplop digital/ }));
    await user.type(screen.getByLabelText("Bank"), "BCA");
    await user.type(screen.getByLabelText("Atas nama"), "Rafi Pratama");
    await user.click(screen.getByRole("radio", { name: /Tidak dulu/ }));
    expect(screen.queryByLabelText("Bank")).not.toBeInTheDocument();
    await next(user);
    await user.click(screen.getByRole("button", { name: "100 juta" }));
    expect(screen.getByRole("button", { name: "100 juta" })).toHaveClass("is-selected");
    expect(screen.getByRole("button", { name: "50 juta" })).not.toHaveClass("is-selected");
    expect(screen.getByLabelText("Perkiraan total budget (Rp)")).toHaveValue("100.000.000");
    await next(user);
    // Changing one's mind on the last step works the same way.
    await user.click(screen.getByRole("radio", { name: /Atur sendiri/ }));
    await user.click(screen.getByRole("radio", { name: /Bantu susunkan/ }));
    await user.click(screen.getByRole("button", { name: "Mulai rencanakan" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(vi.mocked(completeOnboardingAction).mock.calls[0][0]).toMatchObject({
      seedChecklist: true,
      budget: 100_000_000,
      giftBankName: null,
      giftAccountNumber: null,
      giftAccountHolder: null,
    });
  });

  it("stays on the last step with an error toast when creating the invitation fails", async () => {
    const user = userEvent.setup();
    vi.mocked(completeOnboardingAction).mockRejectedValue(new Error("boom"));
    render(<OnboardingWizard />);
    await skipToLastStep(user);

    await user.click(screen.getByRole("button", { name: "Mulai rencanakan" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Gagal membuat undangan, coba lagi."));
    expect(push).not.toHaveBeenCalled();
    expect(await screen.findByRole("button", { name: "Mulai rencanakan" })).toBeEnabled();
    expect(heading("Checklist-nya mau disusunkan?")).toBeInTheDocument();
  });
});

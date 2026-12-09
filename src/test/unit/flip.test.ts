import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { requestOrderAction } from "@/app/(app)/dashboard/paket/actions";
import { POST } from "@/app/api/flip/callback/route";
import { FLIP_BILL_FAILED, PAYMENT_LINK_LIFETIME_MS, createBill, flipDate, flipEnabled, isFlipToken } from "@/lib/plans/flip";
import { getPendingOrder, getPlan, requestOrder, setOrderPaymentUrl } from "@/lib/plans/queries";
import { attachTestDatabase, setTestEnv } from "../support/env";
import { captureRedirect } from "../support/next";

const user = { id: "u1", email: "rafi@example.test", name: "Rafi" };

vi.mock("@/lib/auth/server", () => ({
  requireUser: vi.fn(async () => user),
}));

const FLIP = { FLIP_SECRET_KEY: "secret-key", FLIP_VALIDATION_TOKEN: "callback-token" };
const fetchMock = vi.fn();

function answer(body: unknown, status = 200) {
  fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

function setup(env: Record<string, unknown> = FLIP) {
  setTestEnv(env);
  attachTestDatabase();
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("flip client", () => {
  it("writes dates the way Flip reads them, in WIB", () => {
    expect(flipDate(Date.UTC(2026, 11, 31, 18, 5))).toBe("2027-01-01 01:05");
  });

  it("is enabled only with a secret key", async () => {
    setTestEnv();
    expect(await flipEnabled()).toBe(false);
    setTestEnv(FLIP);
    expect(await flipEnabled()).toBe(true);
  });

  it("accepts only the configured callback token", async () => {
    setTestEnv();
    expect(await isFlipToken("")).toBe(false);
    setTestEnv(FLIP);
    expect(await isFlipToken("callback-token")).toBe(true);
    expect(await isFlipToken("something-else")).toBe(false);
  });

  it("creates a single-use bill in the sandbox, tied to the order", async () => {
    setTestEnv(FLIP);
    answer({ link_id: 2502091430251230005, link_url: "flip.id/pwf-sandbox/$portolabs/#paket" });

    const url = await createBill({ id: "order-1", plan: "premium" }, user, Date.UTC(2026, 11, 8, 3, 0));

    expect(url).toBe("https://flip.id/pwf-sandbox/$portolabs/#paket");
    const [endpoint, init] = fetchMock.mock.calls[0];
    expect(endpoint).toBe("https://bigflip.id/big_sandbox_api/v3/pwf/bill");
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe(`Basic ${btoa("secret-key:")}`);
    expect(JSON.parse(init.body)).toEqual({
      title: "Teman Undangan Premium",
      type: "SINGLE",
      amount: 50_000,
      step: "checkout_seamless",
      sender_name: "Rafi",
      sender_email: "rafi@example.test",
      reference_id: "order-1",
      expired_date: "2026-12-09 10:00",
      redirect_url: "http://localhost:3000/dashboard/paket?bayar=selesai",
    });
  });

  it("uses the configured API and keeps a link that is already complete", async () => {
    setTestEnv({ ...FLIP, FLIP_API_URL: "https://bigflip.id/api" });
    answer({ link_url: "https://flip.id/$portolabs/#paket" });

    expect(await createBill({ id: "o", plan: "utama" }, user, 0)).toBe("https://flip.id/$portolabs/#paket");
    expect(fetchMock.mock.calls[0][0]).toBe("https://bigflip.id/api/v3/pwf/bill");
  });

  it("fails when Flip refuses or answers without a link", async () => {
    setTestEnv(FLIP);
    answer({ code: "VALIDATION_ERROR" }, 422);
    await expect(createBill({ id: "o", plan: "utama" }, user, 0)).rejects.toThrow(FLIP_BILL_FAILED);

    answer({ link_id: 1 });
    await expect(createBill({ id: "o", plan: "utama" }, user, 0)).rejects.toThrow(FLIP_BILL_FAILED);
  });
});

describe("requestOrderAction with Flip", () => {
  it("sends the buyer to the payment link and remembers it", async () => {
    setup();
    answer({ link_url: "flip.id/$portolabs/#utama" });

    expect(await captureRedirect(() => requestOrderAction("utama"))).toBe("https://flip.id/$portolabs/#utama");

    const order = await getPendingOrder(user.id);
    expect(order?.paymentUrl).toBe("https://flip.id/$portolabs/#utama");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).reference_id).toBe(order?.id);
  });

  it("continues the open payment instead of creating a second bill", async () => {
    setup();
    answer({ link_url: "flip.id/$portolabs/#utama" });
    await captureRedirect(() => requestOrderAction("utama"));

    expect(await captureRedirect(() => requestOrderAction("utama"))).toBe("https://flip.id/$portolabs/#utama");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("creates a new bill when the package changes or the link has expired", async () => {
    setup();
    answer({ link_url: "flip.id/$portolabs/#utama" });
    await captureRedirect(() => requestOrderAction("utama"));

    answer({ link_url: "flip.id/$portolabs/#premium" });
    expect(await captureRedirect(() => requestOrderAction("premium"))).toBe("https://flip.id/$portolabs/#premium");

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.now() + PAYMENT_LINK_LIFETIME_MS + 1);
    answer({ link_url: "flip.id/$portolabs/#premium-2" });
    expect(await captureRedirect(() => requestOrderAction("premium"))).toBe("https://flip.id/$portolabs/#premium-2");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("returns to the packages with a notice when the bill cannot be created", async () => {
    setup();
    fetchMock.mockRejectedValue(new Error("network down"));

    expect(await captureRedirect(() => requestOrderAction("utama"))).toBe("/dashboard/paket?bayar=gagal");
    expect((await getPendingOrder(user.id))?.paymentUrl).toBeNull();
  });
});

describe("Flip callback", () => {
  function callback(fields: Record<string, string>) {
    return POST(new Request("http://localhost/api/flip/callback", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(fields),
    }));
  }

  const paid = (referenceId: string, overrides: Record<string, unknown> = {}) =>
    JSON.stringify({
      id: "PGPWF1", bill_link_id: 12, status: "SUCCESSFUL", amount: 30_000, reference_id: referenceId, ...overrides,
    });

  it("unlocks the package of a paid order", async () => {
    setup();
    const order = await requestOrder(user.id, "utama");
    await setOrderPaymentUrl(order.id, "https://flip.id/x");

    const response = await callback({ data: paid(order.id), token: "callback-token" });

    expect(response.status).toBe(200);
    expect(await getPlan(user.id)).toBe("utama");
    expect(await getPendingOrder(user.id)).toBeNull();
  });

  it("refuses a callback without the right token or without a form", async () => {
    setup();
    const order = await requestOrder(user.id, "utama");

    expect((await callback({ data: paid(order.id), token: "wrong" })).status).toBe(403);
    expect((await callback({ data: paid(order.id) })).status).toBe(403);
    const notAForm = await POST(new Request("http://localhost/api/flip/callback", {
      method: "POST", headers: { "content-type": "application/json" }, body: "{}",
    }));
    expect(notAForm.status).toBe(403);
    expect(await getPlan(user.id)).toBeNull();
  });

  it("rejects data it cannot read", async () => {
    setup();

    expect((await callback({ data: "not json", token: "callback-token" })).status).toBe(400);
    expect((await callback({ data: JSON.stringify({ status: "SUCCESSFUL" }), token: "callback-token" })).status).toBe(400);
  });

  it("acknowledges but ignores failed, underpaid and unknown payments", async () => {
    setup();
    const order = await requestOrder(user.id, "premium");

    for (const data of [
      paid(order.id, { status: "FAILED", amount: 50_000 }),
      paid(order.id, { status: "CANCELLED", amount: 50_000 }),
      paid(order.id, { amount: 30_000 }),
      paid("no-such-order", { amount: 50_000 }),
    ]) {
      expect((await callback({ data, token: "callback-token" })).status).toBe(200);
    }
    expect(await getPlan(user.id)).toBeNull();
  });
});

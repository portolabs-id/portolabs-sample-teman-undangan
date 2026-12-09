import type { InvitationView } from "@/lib/invitations/view-model";

const DAY = 86_400_000;

/**
 * Made-up contents for previewing a theme: a couple, a date about two months
 * after `now`, a venue and a gift account. No photos: a theme has to hold up
 * before the couple uploads any.
 */
export function sampleView(template: string, now: number): InvitationView {
  const akadAt = Math.floor((now + 60 * DAY) / DAY) * DAY + 2 * 3_600_000;
  return {
    slug: "contoh",
    template,
    coupleTitle: "Dinda & Rafi",
    groomName: "Rafi Pratama",
    groomParents: "Bapak Hendra & Ibu Lestari",
    brideName: "Dinda Kirana",
    brideParents: "Bapak Yusuf & Ibu Ratna",
    akadAt,
    resepsiAt: akadAt + 3 * 3_600_000,
    venueName: "Gedung Kartika",
    venueAddress: "Jl. Merdeka No. 10, Bandung",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Bandung",
    coverUrl: null,
    gallery: [],
    hasGift: true,
    gift: { bankName: "Bank Contoh", accountNumber: "1234567890", accountHolder: "Dinda Kirana" },
  };
}

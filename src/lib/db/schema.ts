import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

// NOTE: auth.schema is generated in Task 3; until then this re-export is empty.
export const invitations = sqliteTable("invitations", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  slug: text("slug").notNull().unique(),
  template: text("template").notNull().default("classic"),
  groomName: text("groom_name").notNull().default(""),
  groomParents: text("groom_parents").notNull().default(""),
  brideName: text("bride_name").notNull().default(""),
  brideParents: text("bride_parents").notNull().default(""),
  akadAt: integer("akad_at"),
  resepsiAt: integer("resepsi_at"),
  venueName: text("venue_name").notNull().default(""),
  venueAddress: text("venue_address").notNull().default(""),
  mapsUrl: text("maps_url"),
  giftBankName: text("gift_bank_name"),
  giftAccountNumber: text("gift_account_number"),
  giftAccountHolder: text("gift_account_holder"),
  giftQrisKey: text("gift_qris_key"),
  coverPhotoKey: text("cover_photo_key"),
  status: text("status", { enum: ["draft", "published"] }).notNull().default("draft"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const photos = sqliteTable("photos", {
  id: text("id").primaryKey(),
  invitationId: text("invitation_id").notNull(),
  r2Key: text("r2_key").notNull(),
  order: integer("order").notNull().default(0),
  createdAt: integer("created_at").notNull(),
});

export const rsvps = sqliteTable("rsvps", {
  id: text("id").primaryKey(),
  invitationId: text("invitation_id").notNull(),
  guestName: text("guest_name").notNull(),
  attendance: text("attendance", { enum: ["yes", "no", "maybe"] }).notNull(),
  headcount: integer("headcount").notNull().default(1),
  message: text("message"),
  createdAt: integer("created_at").notNull(),
});

/** The package an account has paid for. No row means the account is still browsing for free. */
export const entitlements = sqliteTable("entitlements", {
  userId: text("user_id").primaryKey(),
  plan: text("plan", { enum: ["utama", "premium"] }).notNull(),
  activatedAt: integer("activated_at").notNull(),
});

/** A request to buy a package. An admin marks it paid, which writes the entitlement. */
export const planOrders = sqliteTable("plan_orders", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  plan: text("plan", { enum: ["utama", "premium"] }).notNull(),
  status: text("status", { enum: ["pending", "paid"] }).notNull().default("pending"),
  /** The Flip payment link of a pending order; null when it waits for an admin instead. */
  paymentUrl: text("payment_url"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

/**
 * One row of any planning module (checklist task, guest, expense, vendor…).
 * Every module reads the same columns under its own labels, see
 * `src/lib/planner/modules.ts`. `date` is a calendar day (`YYYY-MM-DD`) and
 * `time` a wall-clock time (`HH:MM`), both free of time zones.
 */
export const plannerItems = sqliteTable(
  "planner_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    module: text("module").notNull(),
    title: text("title").notNull(),
    category: text("category").notNull().default(""),
    amount: integer("amount"),
    amountPaid: integer("amount_paid"),
    date: text("date"),
    time: text("time"),
    contact: text("contact").notNull().default(""),
    link: text("link"),
    note: text("note").notNull().default(""),
    done: integer("done", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [index("planner_items_user_module_idx").on(table.userId, table.module)],
);

export type Invitation = typeof invitations.$inferSelect;
export type Entitlement = typeof entitlements.$inferSelect;
export type PlanOrder = typeof planOrders.$inferSelect;
export type PlannerItem = typeof plannerItems.$inferSelect;
export type Photo = typeof photos.$inferSelect;
export type Rsvp = typeof rsvps.$inferSelect;

export * from "./auth.schema";

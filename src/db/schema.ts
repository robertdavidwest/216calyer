import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  date,
  pgEnum,
} from "drizzle-orm/pg-core";

export const residentRole = pgEnum("resident_role", ["admin", "resident"]);
export const meetingType = pgEnum("meeting_type", [
  "board",
  "annual",
  "special",
]);

export const residents = pgTable("residents", {
  id: serial("id").primaryKey(),
  email: text("email").unique(),
  name: text("name"),
  unit: text("unit"),
  role: residentRole("role").notNull().default("resident"),
  active: boolean("active").notNull().default(true),
  clerkUserId: text("clerk_user_id"),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const meetings = pgTable("meetings", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  meetingDate: date("meeting_date").notNull(),
  type: meetingType("type").notNull().default("board"),
  location: text("location"),
  agendaSummary: text("details"),
  agenda: text("agenda"),
  summary: text("summary"),
  published: boolean("published").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const vendors = pgTable("vendors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  contactName: text("contact_name"),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  accountNumber: text("account_number"),
  notes: text("notes"),
  emergency: boolean("emergency").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(100),
  active: boolean("active").notNull().default(true),
});

export const paymentMethods = pgTable("payment_methods", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  provider: text("provider"),
  url: text("url"),
  instructions: text("instructions"),
  isPrimary: boolean("is_primary").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(100),
  active: boolean("active").notNull().default(true),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value"),
});

export type Resident = typeof residents.$inferSelect;
export type Meeting = typeof meetings.$inferSelect;
export type Vendor = typeof vendors.$inferSelect;
export type PaymentMethod = typeof paymentMethods.$inferSelect;

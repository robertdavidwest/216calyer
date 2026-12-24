"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  meetings,
  paymentMethods,
  residents,
  settings,
  vendors,
} from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { sendInvitation } from "@/lib/clerk";
import { slugify } from "@/lib/format";

function text(form: FormData, key: string): string | null {
  const value = form.get(key);
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function required(form: FormData, key: string): string {
  const value = text(form, key);
  if (!value) throw new Error(`Missing required field: ${key}`);
  return value;
}

function flag(form: FormData, key: string): boolean {
  return form.get(key) === "on" || form.get(key) === "true";
}

function number(form: FormData, key: string, fallback: number): number {
  const value = text(form, key);
  const parsed = value ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : fallback;
}

async function invite(email: string): Promise<void> {
  try {
    await sendInvitation(email);
  } catch {
    return;
  }
}

export async function createMeeting(form: FormData): Promise<void> {
  await requireAdmin();

  const title = required(form, "title");
  const meetingDate = required(form, "meetingDate");
  const base = slugify(`${meetingDate}-${title}`);

  const rows = await getDb()
    .insert(meetings)
    .values({
      title,
      meetingDate,
      slug: base,
      type: (text(form, "type") ?? "board") as "board" | "annual" | "special",
      location: text(form, "location"),
      agenda: text(form, "agenda"),
      summary: text(form, "summary"),
      published: flag(form, "published"),
    })
    .returning({ id: meetings.id });

  revalidatePath("/meetings");
  revalidatePath("/admin/meetings");
  revalidatePath("/");
  redirect(`/admin/meetings/${rows[0].id}`);
}

export async function updateMeeting(form: FormData): Promise<void> {
  await requireAdmin();

  const id = Number(required(form, "id"));
  const title = required(form, "title");
  const meetingDate = required(form, "meetingDate");

  await getDb()
    .update(meetings)
    .set({
      title,
      meetingDate,
      type: (text(form, "type") ?? "board") as "board" | "annual" | "special",
      location: text(form, "location"),
      agenda: text(form, "agenda"),
      summary: text(form, "summary"),
      published: flag(form, "published"),
      updatedAt: sql`now()`,
    })
    .where(eq(meetings.id, id));

  revalidatePath("/meetings");
  revalidatePath("/admin/meetings");
  revalidatePath(`/admin/meetings/${id}`);
  revalidatePath("/");
}

export async function deleteMeeting(form: FormData): Promise<void> {
  await requireAdmin();

  const id = Number(required(form, "id"));
  await getDb().delete(meetings).where(eq(meetings.id, id));

  revalidatePath("/meetings");
  revalidatePath("/admin/meetings");
  revalidatePath("/");
  redirect("/admin/meetings");
}

export async function saveVendor(form: FormData): Promise<void> {
  await requireAdmin();

  const idValue = text(form, "id");
  const values = {
    name: required(form, "name"),
    category: required(form, "category"),
    contactName: text(form, "contactName"),
    phone: text(form, "phone"),
    email: text(form, "email"),
    website: text(form, "website"),
    accountNumber: text(form, "accountNumber"),
    notes: text(form, "notes"),
    emergency: flag(form, "emergency"),
    sortOrder: number(form, "sortOrder", 100),
    active: !flag(form, "archive"),
  };

  if (idValue) {
    await getDb()
      .update(vendors)
      .set(values)
      .where(eq(vendors.id, Number(idValue)));
  } else {
    await getDb().insert(vendors).values(values);
  }

  revalidatePath("/vendors");
  revalidatePath("/admin/vendors");
  revalidatePath("/");
}

export async function deleteVendor(form: FormData): Promise<void> {
  await requireAdmin();

  await getDb().delete(vendors).where(eq(vendors.id, Number(required(form, "id"))));

  revalidatePath("/vendors");
  revalidatePath("/admin/vendors");
  revalidatePath("/");
}

export async function savePaymentMethod(form: FormData): Promise<void> {
  await requireAdmin();

  const idValue = text(form, "id");
  const isPrimary = flag(form, "isPrimary");
  const db = getDb();

  if (isPrimary) {
    await db.update(paymentMethods).set({ isPrimary: false });
  }

  const values = {
    label: required(form, "label"),
    provider: text(form, "provider"),
    url: text(form, "url"),
    instructions: text(form, "instructions"),
    isPrimary,
    sortOrder: number(form, "sortOrder", 100),
    active: !flag(form, "archive"),
  };

  if (idValue) {
    await db
      .update(paymentMethods)
      .set(values)
      .where(eq(paymentMethods.id, Number(idValue)));
  } else {
    await db.insert(paymentMethods).values(values);
  }

  revalidatePath("/payments");
  revalidatePath("/admin/payments");
  revalidatePath("/");
}

export async function deletePaymentMethod(form: FormData): Promise<void> {
  await requireAdmin();

  await getDb()
    .delete(paymentMethods)
    .where(eq(paymentMethods.id, Number(required(form, "id"))));

  revalidatePath("/payments");
  revalidatePath("/admin/payments");
  revalidatePath("/");
}

export async function addResident(form: FormData): Promise<void> {
  await requireAdmin();

  const email = text(form, "email")?.toLowerCase() ?? null;
  const values = {
    name: text(form, "name"),
    unit: text(form, "unit"),
    role: (text(form, "role") ?? "resident") as "admin" | "resident",
  };

  if (!email) {
    await getDb().insert(residents).values({ ...values, email: null });
    revalidatePath("/admin/residents");
    return;
  }

  await getDb()
    .insert(residents)
    .values({ ...values, email })
    .onConflictDoUpdate({
      target: residents.email,
      set: { ...values, active: true },
    });

  await invite(email);

  revalidatePath("/admin/residents");
}

export async function updateResident(form: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = Number(required(form, "id"));
  const isSelf = id === admin.id;
  const role = (text(form, "role") ?? "resident") as "admin" | "resident";

  const db = getDb();
  const rows = await db
    .select()
    .from(residents)
    .where(eq(residents.id, id))
    .limit(1);
  const existing = rows[0];
  if (!existing) return;

  const email = existing.email
    ? existing.email
    : (text(form, "email")?.toLowerCase() ?? null);

  await db
    .update(residents)
    .set({
      name: text(form, "name"),
      unit: text(form, "unit"),
      email,
      role: isSelf ? "admin" : role,
      active: isSelf ? true : !flag(form, "revoke"),
    })
    .where(eq(residents.id, id));

  if (!existing.email && email) {
    await invite(email);
  }

  revalidatePath("/admin/residents");
  revalidatePath(`/admin/residents/${id}`);
  revalidatePath("/");
}

export async function deleteResident(form: FormData): Promise<void> {
  const admin = await requireAdmin();

  const id = Number(required(form, "id"));
  if (id === admin.id) return;

  await getDb().delete(residents).where(eq(residents.id, id));

  revalidatePath("/admin/residents");
  redirect("/admin/residents");
}

export async function inviteResident(form: FormData): Promise<void> {
  await requireAdmin();

  await sendInvitation(required(form, "email").toLowerCase());

  revalidatePath("/admin/residents");
}

export async function saveSetting(form: FormData): Promise<void> {
  await requireAdmin();

  const key = required(form, "key");
  const value = text(form, "value");

  await getDb()
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });

  revalidatePath("/");
  revalidatePath("/payments");
  revalidatePath("/admin/settings");
}

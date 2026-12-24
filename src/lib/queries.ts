import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  meetings,
  paymentMethods,
  settings,
  vendors,
  type Meeting,
  type PaymentMethod,
  type Vendor,
} from "@/db/schema";

export async function getPublishedMeetings(): Promise<Meeting[]> {
  return getDb()
    .select()
    .from(meetings)
    .where(eq(meetings.published, true))
    .orderBy(desc(meetings.meetingDate));
}

export async function getMeetingBySlug(
  slug: string,
): Promise<Meeting | undefined> {
  const rows = await getDb()
    .select()
    .from(meetings)
    .where(eq(meetings.slug, slug))
    .limit(1);
  return rows[0];
}

export async function getActiveVendors(): Promise<Vendor[]> {
  return getDb()
    .select()
    .from(vendors)
    .where(eq(vendors.active, true))
    .orderBy(asc(vendors.sortOrder), asc(vendors.name));
}

export async function getEmergencyVendors(): Promise<Vendor[]> {
  return getDb()
    .select()
    .from(vendors)
    .where(and(eq(vendors.active, true), eq(vendors.emergency, true)))
    .orderBy(asc(vendors.sortOrder), asc(vendors.name));
}

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  return getDb()
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.active, true))
    .orderBy(desc(paymentMethods.isPrimary), asc(paymentMethods.sortOrder));
}

export async function getSetting(key: string): Promise<string | null> {
  const rows = await getDb()
    .select()
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);
  return rows[0]?.value ?? null;
}

export function groupVendorsByCategory(list: Vendor[]): [string, Vendor[]][] {
  const groups = new Map<string, Vendor[]>();
  for (const vendor of list) {
    const bucket = groups.get(vendor.category) ?? [];
    bucket.push(vendor);
    groups.set(vendor.category, bucket);
  }
  return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}

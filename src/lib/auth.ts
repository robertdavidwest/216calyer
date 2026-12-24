import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { residents, type Resident } from "@/db/schema";

export async function getResident(): Promise<Resident | null> {
  const user = await currentUser();
  if (!user) return null;

  const primary = user.primaryEmailAddress;
  if (primary?.verification?.status !== "verified") return null;

  const email = primary.emailAddress.toLowerCase();

  const rows = await getDb()
    .select()
    .from(residents)
    .where(eq(residents.email, email))
    .limit(1);

  const resident = rows[0];
  if (!resident || !resident.active) return null;
  return resident;
}

export async function requireResident(): Promise<Resident> {
  const resident = await getResident();
  if (!resident) redirect("/no-access");
  return resident;
}

export async function requireAdmin(): Promise<Resident> {
  const resident = await requireResident();
  if (resident.role !== "admin") redirect("/");
  return resident;
}

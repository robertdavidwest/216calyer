import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { residents } from "../src/db/schema";

async function main(): Promise<void> {
  const email = process.argv[2]?.trim().toLowerCase();
  const name = process.argv[3]?.trim() ?? null;
  const unit = process.argv[4]?.trim() ?? null;

  if (!email) {
    console.error("Usage: tsx scripts/seed-admin.ts <email> [name] [unit]");
    process.exit(1);
  }

  const db = drizzle(neon(process.env.DATABASE_URL!));

  await db
    .insert(residents)
    .values({ email, name, unit, role: "admin", active: true })
    .onConflictDoUpdate({
      target: residents.email,
      set: { role: "admin", active: true },
    });

  console.log(`Board admin ready: ${email}`);
}

main();

import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { meetings, residents, vendors } from "@/db/schema";
import { Card } from "@/components/ui";

export const metadata = { title: "Manage" };

export default async function AdminHome() {
  const db = getDb();
  const [meetingCount, draftCount, vendorCount, residentCount] =
    await Promise.all([
      db.select({ value: count() }).from(meetings),
      db
        .select({ value: count() })
        .from(meetings)
        .where(eq(meetings.published, false)),
      db.select({ value: count() }).from(vendors).where(eq(vendors.active, true)),
      db
        .select({ value: count() })
        .from(residents)
        .where(eq(residents.active, true)),
    ]);

  const stats = [
    { label: "Meeting records", value: meetingCount[0].value, href: "/admin/meetings" },
    { label: "Unpublished drafts", value: draftCount[0].value, href: "/admin/meetings" },
    { label: "Active vendors", value: vendorCount[0].value, href: "/admin/vendors" },
    { label: "Residents with access", value: residentCount[0].value, href: "/admin/residents" },
  ];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="h-full transition-colors hover:border-brick/40">
              <p className="display text-3xl font-semibold">{stat.value}</p>
              <p className="mt-1 text-xs text-muted">{stat.label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <p className="eyebrow">How access works</p>
        <div className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
          <p>
            Only email addresses on the Residents list can get in. Adding
            someone here also adds them to Clerk&apos;s sign-up allowlist, so
            nobody else can create an account.
          </p>
          <p>
            Turning access off blocks that person immediately on their next
            request, even if they are already signed in. Use that when a unit
            sells rather than deleting the row, so the history stays intact.
          </p>
        </div>
      </Card>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { vendors } from "@/db/schema";
import { Card } from "@/components/ui";
import { Button } from "@/components/form";
import { deleteVendor, saveVendor } from "../../actions";
import { VendorFields } from "../fields";

export const metadata = { title: "Edit vendor" };

export default async function EditVendor({
  params,
}: PageProps<"/admin/vendors/[id]">) {
  const { id } = await params;
  const db = getDb();

  const rows = await db
    .select()
    .from(vendors)
    .where(eq(vendors.id, Number(id)))
    .limit(1);

  const vendor = rows[0];
  if (!vendor) notFound();

  const all = await db
    .select({ category: vendors.category })
    .from(vendors)
    .orderBy(asc(vendors.category));
  const categories = [...new Set(all.map((v) => v.category))];

  return (
    <div className="space-y-6">
      <datalist id="vendor-categories">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      <Link href="/admin/vendors" className="text-sm text-muted hover:text-ink">
        &larr; All vendors
      </Link>

      <Card>
        <form action={saveVendor} className="space-y-4">
          <input type="hidden" name="id" value={vendor.id} />
          <VendorFields vendor={vendor} />
          <Button type="submit">Save changes</Button>
        </form>
      </Card>

      <form action={deleteVendor}>
        <input type="hidden" name="id" value={vendor.id} />
        <Button type="submit" variant="danger">
          Delete this vendor
        </Button>
      </form>
    </div>
  );
}

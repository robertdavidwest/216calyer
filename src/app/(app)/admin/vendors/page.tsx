import Link from "next/link";
import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { vendors } from "@/db/schema";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button } from "@/components/form";
import { formatPhone } from "@/lib/format";
import { saveVendor } from "../actions";
import { VendorFields } from "./fields";

export const metadata = { title: "Manage vendors" };

export default async function AdminVendors() {
  const all = await getDb()
    .select()
    .from(vendors)
    .orderBy(asc(vendors.category), asc(vendors.sortOrder), asc(vendors.name));

  const categories = [...new Set(all.map((v) => v.category))];

  return (
    <div className="space-y-8">
      <datalist id="vendor-categories">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      <Card>
        <details>
          <summary className="cursor-pointer select-none text-sm font-medium text-brick">
            + Add a vendor
          </summary>
          <form action={saveVendor} className="mt-5 space-y-4">
            <VendorFields />
            <Button type="submit">Add vendor</Button>
          </form>
        </details>
      </Card>

      {all.length === 0 ? (
        <EmptyState
          title="No vendors yet"
          body="Add the building's service providers above so residents always know who to call."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium text-faint">Name</th>
                <th className="py-2 pr-4 font-medium text-faint">Category</th>
                <th className="py-2 pr-4 font-medium text-faint">Contact</th>
                <th className="py-2 pr-4 font-medium text-faint">Phone</th>
                <th className="py-2 pr-4 font-medium text-faint">Shown</th>
                <th className="py-2 font-medium text-faint">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {all.map((vendor) => (
                <tr key={vendor.id} className="border-b border-line/60">
                  <td className="py-3 pr-4 font-medium">
                    <span className="inline-flex items-center gap-2">
                      {vendor.name}
                      {vendor.emergency && <Badge tone="brick">24/7</Badge>}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-muted">{vendor.category}</td>
                  <td className="py-3 pr-4 text-muted">
                    {vendor.contactName ?? <span className="text-faint">-</span>}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap text-muted">
                    {vendor.phone ? (
                      formatPhone(vendor.phone)
                    ) : (
                      <span className="text-faint">-</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {vendor.active ? (
                      <Badge tone="moss">Visible</Badge>
                    ) : (
                      <Badge tone="neutral">Hidden</Badge>
                    )}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <Link
                      href={`/admin/vendors/${vendor.id}`}
                      className="text-brick hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

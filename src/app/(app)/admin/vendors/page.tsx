import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { vendors, type Vendor } from "@/db/schema";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button, Checkbox, Field, Input, Textarea } from "@/components/form";
import { deleteVendor, saveVendor } from "../actions";

export const metadata = { title: "Manage vendors" };

function VendorFields({ vendor }: { vendor?: Vendor }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <Input name="name" required defaultValue={vendor?.name ?? ""} />
        </Field>
        <Field label="Category" hint="Vendors are grouped by this on the public page.">
          <Input
            name="category"
            required
            list="vendor-categories"
            defaultValue={vendor?.category ?? ""}
            placeholder="Plumbing"
          />
        </Field>
        <Field label="Contact name">
          <Input name="contactName" defaultValue={vendor?.contactName ?? ""} />
        </Field>
        <Field label="Phone">
          <Input name="phone" defaultValue={vendor?.phone ?? ""} />
        </Field>
        <Field label="Email">
          <Input name="email" type="email" defaultValue={vendor?.email ?? ""} />
        </Field>
        <Field label="Website">
          <Input name="website" defaultValue={vendor?.website ?? ""} />
        </Field>
        <Field label="Account number">
          <Input
            name="accountNumber"
            defaultValue={vendor?.accountNumber ?? ""}
          />
        </Field>
        <Field label="Sort order" hint="Lower sorts first within a category.">
          <Input
            name="sortOrder"
            type="number"
            defaultValue={vendor?.sortOrder ?? 100}
          />
        </Field>
      </div>
      <Field label="Notes">
        <Textarea name="notes" rows={3} defaultValue={vendor?.notes ?? ""} />
      </Field>
      <div className="flex flex-wrap gap-5">
        <Checkbox
          name="emergency"
          label="24/7 emergency contact"
          defaultChecked={vendor?.emergency}
        />
        <Checkbox
          name="archive"
          label="Hide from residents"
          defaultChecked={vendor ? !vendor.active : false}
        />
      </div>
    </>
  );
}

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
        <div className="space-y-3">
          {all.map((vendor) => (
            <Card key={vendor.id}>
              <details>
                <summary className="flex cursor-pointer select-none flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-medium">{vendor.name}</span>
                  <span className="text-xs text-faint">{vendor.category}</span>
                  {vendor.emergency && <Badge tone="brick">24/7</Badge>}
                  {!vendor.active && <Badge tone="neutral">Hidden</Badge>}
                </summary>
                <form action={saveVendor} className="mt-5 space-y-4">
                  <input type="hidden" name="id" value={vendor.id} />
                  <VendorFields vendor={vendor} />
                  <Button type="submit">Save</Button>
                </form>
                <form action={deleteVendor} className="mt-3">
                  <input type="hidden" name="id" value={vendor.id} />
                  <Button type="submit" variant="danger">
                    Delete
                  </Button>
                </form>
              </details>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

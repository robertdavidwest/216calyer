import { type Vendor } from "@/db/schema";
import { Checkbox, Field, Input, Textarea } from "@/components/form";

export function VendorFields({ vendor }: { vendor?: Vendor }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <Input name="name" required defaultValue={vendor?.name ?? ""} />
        </Field>
        <Field
          label="Category"
          hint="Vendors are grouped by this on the public page."
        >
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

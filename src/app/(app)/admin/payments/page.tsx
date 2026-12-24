import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { paymentMethods, type PaymentMethod } from "@/db/schema";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button, Checkbox, Field, Input, Textarea } from "@/components/form";
import { deletePaymentMethod, savePaymentMethod } from "../actions";

export const metadata = { title: "Manage payments" };

function MethodFields({ method }: { method?: PaymentMethod }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Label" hint="What residents see as the heading.">
          <Input
            name="label"
            required
            defaultValue={method?.label ?? ""}
            placeholder="Monthly common charges"
          />
        </Field>
        <Field label="Platform" hint="The service name, e.g. BuildingLink or Zelle.">
          <Input name="provider" defaultValue={method?.provider ?? ""} />
        </Field>
        <Field label="Link">
          <Input
            name="url"
            type="url"
            defaultValue={method?.url ?? ""}
            placeholder="https://"
          />
        </Field>
        <Field label="Sort order">
          <Input
            name="sortOrder"
            type="number"
            defaultValue={method?.sortOrder ?? 100}
          />
        </Field>
      </div>
      <Field label="Instructions" hint="Markdown supported. Step by step is best.">
        <Textarea
          name="instructions"
          rows={8}
          defaultValue={method?.instructions ?? ""}
        />
      </Field>
      <div className="flex flex-wrap gap-5">
        <Checkbox
          name="isPrimary"
          label="Preferred method"
          defaultChecked={method?.isPrimary}
        />
        <Checkbox
          name="archive"
          label="Hide from residents"
          defaultChecked={method ? !method.active : false}
        />
      </div>
    </>
  );
}

export default async function AdminPayments() {
  const all = await getDb()
    .select()
    .from(paymentMethods)
    .orderBy(desc(paymentMethods.isPrimary), asc(paymentMethods.sortOrder));

  return (
    <div className="space-y-8">
      <Card>
        <details>
          <summary className="cursor-pointer select-none text-sm font-medium text-brick">
            + Add a payment method
          </summary>
          <form action={savePaymentMethod} className="mt-5 space-y-4">
            <MethodFields />
            <Button type="submit">Add method</Button>
          </form>
        </details>
      </Card>

      {all.length === 0 ? (
        <EmptyState
          title="No payment methods yet"
          body="Add the platform residents use to pay common charges, with the steps to set up autopay."
        />
      ) : (
        <div className="space-y-3">
          {all.map((method) => (
            <Card key={method.id}>
              <details>
                <summary className="flex cursor-pointer select-none flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-medium">{method.label}</span>
                  {method.provider && (
                    <span className="text-xs text-faint">
                      {method.provider}
                    </span>
                  )}
                  {method.isPrimary && <Badge tone="brick">Preferred</Badge>}
                  {!method.active && <Badge tone="neutral">Hidden</Badge>}
                </summary>
                <form action={savePaymentMethod} className="mt-5 space-y-4">
                  <input type="hidden" name="id" value={method.id} />
                  <MethodFields method={method} />
                  <Button type="submit">Save</Button>
                </form>
                <form action={deletePaymentMethod} className="mt-3">
                  <input type="hidden" name="id" value={method.id} />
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

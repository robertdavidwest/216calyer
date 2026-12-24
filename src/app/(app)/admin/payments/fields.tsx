import { type PaymentMethod } from "@/db/schema";
import { Checkbox, Field, Input, Textarea } from "@/components/form";

export function MethodFields({ method }: { method?: PaymentMethod }) {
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
        <Field
          label="Platform"
          hint="The service name, e.g. BuildingLink or Zelle."
        >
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
      <Field
        label="Instructions"
        hint="Markdown supported. Step by step is best."
      >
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

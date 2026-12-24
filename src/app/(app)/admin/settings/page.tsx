import { Card } from "@/components/ui";
import { Button, Field, Textarea } from "@/components/form";
import { getSetting } from "@/lib/queries";
import { saveSetting } from "../actions";

export const metadata = { title: "Settings" };

const fields = [
  {
    key: "welcome_text",
    label: "Home page welcome",
    hint: "One or two sentences under the building name. Plain text.",
    rows: 3,
  },
  {
    key: "payments_lead",
    label: "Payments intro",
    hint: "Shown under the payments page title. Leave blank to show nothing. Plain text.",
    rows: 3,
  },
  {
    key: "payments_note",
    label: "Payments footnote",
    hint: "Shown in the 'Good to know' box on the payments page. Markdown supported.",
    rows: 6,
  },
];

export default async function AdminSettings() {
  const values = await Promise.all(fields.map((f) => getSetting(f.key)));

  return (
    <div className="space-y-4">
      {fields.map((field, index) => (
        <Card key={field.key}>
          <form action={saveSetting} className="space-y-4">
            <input type="hidden" name="key" value={field.key} />
            <Field label={field.label} hint={field.hint}>
              <Textarea
                name="value"
                rows={field.rows}
                defaultValue={values[index] ?? ""}
              />
            </Field>
            <Button type="submit">Save</Button>
          </form>
        </Card>
      ))}

      <Card>
        <p className="eyebrow">Building photo</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          The hero image is read from <code>public/building.jpg</code> in the
          repository. Replace that file and redeploy to change it. A wide,
          straight-on shot of the facade works best.
        </p>
      </Card>
    </div>
  );
}

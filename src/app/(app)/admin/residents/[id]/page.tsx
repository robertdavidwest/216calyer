import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { residents } from "@/db/schema";
import { CopyButton } from "@/components/copy-button";
import { Badge, Card } from "@/components/ui";
import { Button, Checkbox, Field, Input, Select } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { deleteResident, updateResident } from "../../actions";

export const metadata = { title: "Edit resident" };

export default async function EditResident({
  params,
}: PageProps<"/admin/residents/[id]">) {
  const me = await requireAdmin();
  const { id } = await params;

  const rows = await getDb()
    .select()
    .from(residents)
    .where(eq(residents.id, Number(id)))
    .limit(1);

  const resident = rows[0];
  if (!resident) notFound();

  const isSelf = resident.id === me.id;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/residents"
          className="text-sm text-muted hover:text-ink"
        >
          &larr; All residents
        </Link>
        {isSelf && <Badge tone="brick">You</Badge>}
      </div>

      <Card>
        <form action={updateResident} className="space-y-4">
          <input type="hidden" name="id" value={resident.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              <Input name="name" defaultValue={resident.name ?? ""} />
            </Field>
            <Field label="Unit">
              <Input
                name="unit"
                defaultValue={resident.unit ?? ""}
                placeholder="3B"
              />
            </Field>
            {!isSelf && (
              <Field label="Role">
                <Select name="role" defaultValue={resident.role}>
                  <option value="resident">Resident</option>
                  <option value="admin">Board admin</option>
                </Select>
              </Field>
            )}
          </div>

          {resident.email ? (
            <Field
              label="Email"
              hint="An email cannot be changed once set, because it is what links this row to their login. To move someone to a new address, add the new one as a separate entry and delete this row."
            >
              <div className="flex items-center gap-2">
                <Input defaultValue={resident.email} disabled />
                <CopyButton value={resident.email} />
              </div>
            </Field>
          ) : (
            <Field
              label="Email"
              hint="This entry is directory-only and cannot sign in. Add an address here to give them access."
            >
              <Input name="email" type="email" placeholder="name@example.com" />
            </Field>
          )}

          {isSelf ? (
            <p className="text-xs text-faint">
              You cannot change your own role or revoke your own access. Ask
              another board admin if you need that.
            </p>
          ) : (
            <Checkbox
              name="revoke"
              label="Revoke access"
              defaultChecked={!resident.active}
            />
          )}

          <Button type="submit">Save changes</Button>
        </form>
      </Card>

      {!isSelf && (
        <form action={deleteResident}>
          <input type="hidden" name="id" value={resident.id} />
          <Button type="submit" variant="danger">
            Delete this entry
          </Button>
        </form>
      )}
    </div>
  );
}

import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { residents, type Resident } from "@/db/schema";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button, Checkbox, Field, Input, Select } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { addResident, deleteResident, updateResident } from "../actions";

export const metadata = { title: "Manage residents" };

function ResidentForm({
  resident,
  isSelf,
}: {
  resident: Resident;
  isSelf: boolean;
}) {
  return (
    <>
      <form action={updateResident} className="mt-5 space-y-4">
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
            <Input defaultValue={resident.email} disabled />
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

        <Button type="submit">Save</Button>
      </form>

      {!isSelf && (
        <form action={deleteResident} className="mt-3">
          <input type="hidden" name="id" value={resident.id} />
          <Button type="submit" variant="danger">
            Delete
          </Button>
        </form>
      )}
    </>
  );
}

export default async function AdminResidents() {
  const me = await requireAdmin();
  const all = await getDb()
    .select()
    .from(residents)
    .orderBy(asc(residents.unit), asc(residents.email));

  return (
    <div className="space-y-8">
      <Card>
        <p className="eyebrow">Add someone to the building</p>
        <form action={addResident} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              <Input name="name" />
            </Field>
            <Field label="Unit">
              <Input name="unit" placeholder="3B" />
            </Field>
            <Field
              label="Email"
              hint="Optional. Leave blank to record someone in the directory without giving them access. Must match the address they sign in with."
            >
              <Input name="email" type="email" />
            </Field>
            <Field label="Role">
              <Select name="role" defaultValue="resident">
                <option value="resident">Resident</option>
                <option value="admin">Board admin</option>
              </Select>
            </Field>
          </div>
          <Button type="submit">Add</Button>
        </form>
      </Card>

      {all.length === 0 ? (
        <EmptyState
          title="Nobody in the directory yet"
          body="Add the first person above. An entry needs an email address before they can sign in."
        />
      ) : (
        <div className="space-y-3">
          {all.map((resident) => {
            const isSelf = resident.id === me.id;
            return (
              <Card
                key={resident.id}
                className={resident.active ? "" : "opacity-60"}
              >
                <details>
                  <summary className="flex cursor-pointer select-none flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-medium">
                      {resident.unit ? `Unit ${resident.unit}` : "No unit"}
                    </span>
                    <span className="text-sm">
                      {resident.name ?? "No name"}
                    </span>
                    <span className="text-xs text-faint">
                      {resident.email ?? "no email on file"}
                    </span>
                    {isSelf && <Badge tone="brick">You</Badge>}
                    {resident.role === "admin" && resident.email && (
                      <Badge tone="moss">Board admin</Badge>
                    )}
                    {!resident.email && (
                      <Badge tone="neutral">Directory only</Badge>
                    )}
                    {resident.email && !resident.active && (
                      <Badge tone="neutral">No access</Badge>
                    )}
                  </summary>
                  <ResidentForm resident={resident} isSelf={isSelf} />
                </details>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

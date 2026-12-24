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
        <p className="eyebrow">Invite a resident</p>
        <form action={addResident} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Email"
              hint="Must match the address they sign in with."
            >
              <Input name="email" type="email" required />
            </Field>
            <Field label="Name">
              <Input name="name" />
            </Field>
            <Field label="Unit">
              <Input name="unit" placeholder="3B" />
            </Field>
            <Field label="Role">
              <Select name="role" defaultValue="resident">
                <option value="resident">Resident</option>
                <option value="admin">Board admin</option>
              </Select>
            </Field>
          </div>
          <Button type="submit">Add to the list</Button>
        </form>
      </Card>

      {all.length === 0 ? (
        <EmptyState
          title="No residents on the list"
          body="Add the first address above. Nobody can sign in until their email is here."
        />
      ) : (
        <div className="space-y-3">
          {all.map((resident) => {
            const isSelf = resident.id === me.id;
            return (
              <Card key={resident.id} className={resident.active ? "" : "opacity-60"}>
                <details>
                  <summary className="flex cursor-pointer select-none flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-medium">
                      {resident.unit ? `Unit ${resident.unit}` : "No unit"}
                    </span>
                    <span className="text-sm">{resident.name ?? "No name"}</span>
                    <span className="text-xs text-faint">{resident.email}</span>
                    {isSelf && <Badge tone="brick">You</Badge>}
                    {resident.role === "admin" && (
                      <Badge tone="moss">Board admin</Badge>
                    )}
                    {!resident.active && <Badge tone="neutral">No access</Badge>}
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

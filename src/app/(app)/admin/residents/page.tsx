import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { residents } from "@/db/schema";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button, Field, Input, Select } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { addResident, setResidentAccess, setResidentRole } from "../actions";

export const metadata = { title: "Manage residents" };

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
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="eyebrow py-2 pr-4 font-semibold">Unit</th>
                <th className="eyebrow py-2 pr-4 font-semibold">Resident</th>
                <th className="eyebrow py-2 pr-4 font-semibold">Role</th>
                <th className="eyebrow py-2 font-semibold">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {all.map((resident) => (
                <tr key={resident.id} className={resident.active ? "" : "opacity-55"}>
                  <td className="py-3 pr-4 align-top font-medium">
                    {resident.unit ?? "-"}
                  </td>
                  <td className="py-3 pr-4 align-top">
                    <p>{resident.name ?? "-"}</p>
                    <p className="text-xs text-faint">{resident.email}</p>
                  </td>
                  <td className="py-3 pr-4 align-top">
                    {resident.id === me.id ? (
                      <Badge tone="brick">You</Badge>
                    ) : (
                      <form action={setResidentRole} className="flex gap-2">
                        <input type="hidden" name="id" value={resident.id} />
                        <select
                          name="role"
                          defaultValue={resident.role}
                          className="rounded-lg border border-line bg-surface px-2 py-1 text-xs"
                        >
                          <option value="resident">Resident</option>
                          <option value="admin">Board admin</option>
                        </select>
                        <button
                          type="submit"
                          className="text-xs text-brick hover:underline"
                        >
                          Set
                        </button>
                      </form>
                    )}
                  </td>
                  <td className="py-3 align-top">
                    {resident.id === me.id ? (
                      <span className="text-xs text-faint">Active</span>
                    ) : (
                      <form action={setResidentAccess}>
                        <input type="hidden" name="id" value={resident.id} />
                        <input
                          type="hidden"
                          name="active"
                          value={resident.active ? "false" : "true"}
                        />
                        <button
                          type="submit"
                          className="text-xs text-brick hover:underline"
                        >
                          {resident.active ? "Revoke" : "Restore"}
                        </button>
                      </form>
                    )}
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

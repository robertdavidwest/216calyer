import Link from "next/link";
import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { residents, type Resident } from "@/db/schema";
import { CopyButton } from "@/components/copy-button";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button, Field, Input, Select } from "@/components/form";
import { requireAdmin } from "@/lib/auth";
import { getSignupStates, type SignupState } from "@/lib/clerk";
import { addResident } from "../actions";

export const metadata = { title: "Manage residents" };

function access(resident: Resident) {
  if (!resident.email) return <Badge tone="neutral">Directory only</Badge>;
  if (!resident.active) return <Badge tone="neutral">Access revoked</Badge>;
  return <Badge tone="moss">On the list</Badge>;
}

function signup(resident: Resident, state: SignupState | undefined) {
  if (!resident.email) return <span className="text-faint">-</span>;
  if (state === "signed_up") return <Badge tone="moss">Signed up</Badge>;
  if (state === "unknown") {
    return <span className="text-faint">Clerk unreachable</span>;
  }
  return <span className="text-faint">Not yet</span>;
}

export default async function AdminResidents() {
  const me = await requireAdmin();
  const all = await getDb()
    .select()
    .from(residents)
    .orderBy(asc(residents.unit), asc(residents.name));

  const signupStates = await getSignupStates(
    all
      .map((resident) => resident.email)
      .filter((email): email is string => email !== null),
  );

  return (
    <div className="space-y-8">
      <Card>
        <details>
          <summary className="cursor-pointer select-none text-sm font-medium text-brick">
            + Add someone to the building
          </summary>
          <form action={addResident} className="mt-5 space-y-4">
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
        </details>
      </Card>

      {all.length === 0 ? (
        <EmptyState
          title="Nobody in the directory yet"
          body="Add the first person above. An entry needs an email address before they can sign in."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium text-faint">Unit</th>
                <th className="py-2 pr-4 font-medium text-faint">Name</th>
                <th className="py-2 pr-4 font-medium text-faint">Email</th>
                <th className="py-2 pr-4 font-medium text-faint">Role</th>
                <th className="py-2 pr-4 font-medium text-faint">
                  On the list
                </th>
                <th className="py-2 pr-4 font-medium text-faint">
                  Clerk account
                </th>
                <th className="py-2 font-medium text-faint">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {all.map((resident) => (
                <tr key={resident.id} className="border-b border-line/60">
                  <td className="py-3 pr-4 font-medium whitespace-nowrap">
                    {resident.unit ?? <span className="text-faint">-</span>}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="inline-flex items-center gap-2">
                      {resident.name ?? <span className="text-faint">-</span>}
                      {resident.id === me.id && (
                        <Badge tone="brick">You</Badge>
                      )}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-muted">
                    {resident.email ? (
                      <span className="inline-flex items-center gap-1.5">
                        {resident.email}
                        <CopyButton value={resident.email} />
                      </span>
                    ) : (
                      <span className="text-faint">-</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {resident.role === "admin" ? "Board admin" : "Resident"}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {access(resident)}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {signup(
                      resident,
                      resident.email
                        ? signupStates.get(resident.email.toLowerCase())
                        : undefined,
                    )}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <Link
                      href={`/admin/residents/${resident.id}`}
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

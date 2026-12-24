import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { getDb } from "@/db";
import { paymentMethods } from "@/db/schema";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button } from "@/components/form";
import { savePaymentMethod } from "../actions";
import { MethodFields } from "./fields";

export const metadata = { title: "Manage payments" };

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
          body="Add the platform residents use to pay common charges."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium text-faint">Label</th>
                <th className="py-2 pr-4 font-medium text-faint">Platform</th>
                <th className="py-2 pr-4 font-medium text-faint">Link</th>
                <th className="py-2 pr-4 font-medium text-faint">Shown</th>
                <th className="py-2 font-medium text-faint">
                  <span className="sr-only">Edit</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {all.map((method) => (
                <tr key={method.id} className="border-b border-line/60">
                  <td className="py-3 pr-4 font-medium">
                    <span className="inline-flex items-center gap-2">
                      {method.label}
                      {method.isPrimary && (
                        <Badge tone="brick">Preferred</Badge>
                      )}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-muted">
                    {method.provider ?? <span className="text-faint">-</span>}
                  </td>
                  <td className="py-3 pr-4 text-muted">
                    {method.url ? "Yes" : <span className="text-faint">-</span>}
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {method.active ? (
                      <Badge tone="moss">Visible</Badge>
                    ) : (
                      <Badge tone="neutral">Hidden</Badge>
                    )}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <Link
                      href={`/admin/payments/${method.id}`}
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

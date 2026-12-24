import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { paymentMethods } from "@/db/schema";
import { Card } from "@/components/ui";
import { Button } from "@/components/form";
import { deletePaymentMethod, savePaymentMethod } from "../../actions";
import { MethodFields } from "../fields";

export const metadata = { title: "Edit payment method" };

export default async function EditPaymentMethod({
  params,
}: PageProps<"/admin/payments/[id]">) {
  const { id } = await params;

  const rows = await getDb()
    .select()
    .from(paymentMethods)
    .where(eq(paymentMethods.id, Number(id)))
    .limit(1);

  const method = rows[0];
  if (!method) notFound();

  return (
    <div className="space-y-6">
      <Link href="/admin/payments" className="text-sm text-muted hover:text-ink">
        &larr; All payment methods
      </Link>

      <Card>
        <form action={savePaymentMethod} className="space-y-4">
          <input type="hidden" name="id" value={method.id} />
          <MethodFields method={method} />
          <Button type="submit">Save changes</Button>
        </form>
      </Card>

      <form action={deletePaymentMethod}>
        <input type="hidden" name="id" value={method.id} />
        <Button type="submit" variant="danger">
          Delete this method
        </Button>
      </form>
    </div>
  );
}

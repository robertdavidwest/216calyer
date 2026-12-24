import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { getPaymentMethods, getSetting } from "@/lib/queries";

export const metadata = { title: "Payments" };

export default async function PaymentsPage() {
  const [methods, note] = await Promise.all([
    getPaymentMethods(),
    getSetting("payments_note"),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="Common charges"
        title="Paying your monthly charges"
        lead="Charges are due on the first of each month. Set up autopay if you can - it saves the board chasing late payments."
      />

      {methods.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No payment method listed yet"
            body="A board admin can add the payment platform and instructions from the Manage area."
          />
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {methods.map((method) => (
            <Card key={method.id}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="display text-xl font-semibold">
                  {method.label}
                </h2>
                {method.isPrimary && <Badge tone="brick">Preferred</Badge>}
              </div>

              {method.provider && (
                <p className="mt-1 text-sm text-faint">
                  Platform: {method.provider}
                </p>
              )}

              {method.instructions && (
                <div className="mt-4">
                  <Markdown>{method.instructions}</Markdown>
                </div>
              )}

              {method.url && (
                <a
                  href={method.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-brick px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  Go to {method.provider ?? method.label}
                  <span aria-hidden>&rarr;</span>
                </a>
              )}
            </Card>
          ))}
        </div>
      )}

      {note && (
        <div className="mt-10 rounded-xl border border-line bg-sunken/60 p-5">
          <p className="eyebrow">Good to know</p>
          <div className="mt-2">
            <Markdown>{note}</Markdown>
          </div>
        </div>
      )}
    </div>
  );
}

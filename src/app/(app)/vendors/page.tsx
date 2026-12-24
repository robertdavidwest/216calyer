import { CopyButton } from "@/components/copy-button";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { formatPhone } from "@/lib/format";
import { getActiveVendors, groupVendorsByCategory } from "@/lib/queries";

export const metadata = { title: "Vendors" };

export default async function VendorsPage() {
  const vendorList = await getActiveVendors();
  const grouped = groupVendorsByCategory(vendorList);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="Directory"
        title="Building vendors"
        lead="Who services the building, and how to reach them."
      />

      {vendorList.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="The directory is empty"
            body="A board admin can add vendors from the Manage area."
          />
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {grouped.map(([category, items]) => (
            <section key={category}>
              <h2 className="eyebrow border-b border-line pb-2">{category}</h2>
              <ul className="divide-y divide-line">
                {items.map((vendor) => (
                  <li key={vendor.id} className="py-4">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-medium">{vendor.name}</h3>
                      {vendor.emergency && (
                        <Badge tone="brick">24/7 emergency</Badge>
                      )}
                    </div>

                    {vendor.contactName && (
                      <p className="mt-0.5 text-sm text-muted">
                        Ask for {vendor.contactName}
                      </p>
                    )}

                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                      {vendor.phone && (
                        <a
                          href={`tel:${vendor.phone.replace(/\D/g, "")}`}
                          className="text-brick hover:underline"
                        >
                          {formatPhone(vendor.phone)}
                        </a>
                      )}
                      {vendor.email && (
                        <span className="inline-flex items-center gap-1.5">
                          <a
                            href={`mailto:${vendor.email}`}
                            className="text-brick hover:underline"
                          >
                            {vendor.email}
                          </a>
                          <CopyButton value={vendor.email} />
                        </span>
                      )}
                      {vendor.website && (
                        <a
                          href={vendor.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted hover:text-ink hover:underline"
                        >
                          Website
                        </a>
                      )}
                    </div>

                    {vendor.accountNumber && (
                      <p className="mt-2 text-xs text-faint">
                        Account {vendor.accountNumber}
                      </p>
                    )}

                    {vendor.notes && (
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {vendor.notes}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

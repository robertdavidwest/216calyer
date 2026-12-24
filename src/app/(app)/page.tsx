import Link from "next/link";
import { AgendaPreview } from "@/components/agenda-preview";
import { Markdown } from "@/components/markdown";
import { BuildingHero } from "@/components/building-hero";
import { Badge, Card, LinkCard } from "@/components/ui";
import { formatMeetingDate, formatPhone, plainPreview } from "@/lib/format";
import {
  getEmergencyVendors,
  getPaymentMethods,
  getPublishedMeetings,
  getSetting,
} from "@/lib/queries";

export default async function HomePage() {
  const [welcome, methods, meetingList, emergency] = await Promise.all([
    getSetting("welcome_text"),
    getPaymentMethods(),
    getPublishedMeetings(),
    getEmergencyVendors(),
  ]);

  const primary = methods.find((m) => m.isPrimary) ?? methods[0];
  const latest = meetingList[0];

  return (
    <>
      <BuildingHero welcome={welcome} />

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-3">
          <LinkCard
            href="/payments"
            label="Common charges"
            title={primary?.provider ?? "How to pay"}
            body={
              primary
                ? `Pay your monthly common charges through ${primary.provider ?? primary.label}.`
                : "Where and how to pay your monthly common charges."
            }
          />
          <LinkCard
            href="/vendors"
            label="Directory"
            title="Vendors"
            body="Supers, plumbers, elevator, pest, insurance - who to call and when."
          />
          <LinkCard
            href="/meetings"
            label="Archive"
            title="Meetings"
            body="Agendas and decision summaries from every board meeting."
          />
        </div>

        {(latest || emergency.length > 0) && (
          <div className="mt-10 grid gap-4 lg:grid-cols-2">
            {latest && (
              <Card>
                <div className="flex items-center justify-between gap-3">
                  <p className="eyebrow">Most recent meeting</p>
                  <Badge tone="neutral">{latest.type}</Badge>
                </div>
                <h3 className="display mt-2 text-lg font-semibold">
                  {latest.title}
                </h3>
                <p className="mt-1 text-sm text-faint">
                  {formatMeetingDate(latest.meetingDate)}
                  {latest.location ? ` · ${latest.location}` : ""}
                </p>
                {latest.agendaSummary && (
                  <div className="mt-3 text-sm text-muted">
                    <Markdown>{latest.agendaSummary}</Markdown>
                  </div>
                )}
                {latest.agenda && <AgendaPreview agenda={latest.agenda} />}
                {latest.summary && (
                  <div className="mt-3">
                    <p className="eyebrow">What was decided</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {plainPreview(latest.summary, 180)}
                    </p>
                  </div>
                )}
                <Link
                  href={`/meetings/${latest.slug}`}
                  className="mt-4 inline-block text-sm text-brick hover:underline"
                >
                  {latest.summary ? "Read the summary" : "Open the record"}{" "}
                  &rarr;
                </Link>
              </Card>
            )}

            {emergency.length > 0 && (
              <Card>
                <p className="eyebrow">If something is wrong right now</p>
                <ul className="mt-3 divide-y divide-line">
                  {emergency.map((vendor) => (
                    <li
                      key={vendor.id}
                      className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0"
                    >
                      <div>
                        <p className="text-sm font-medium">{vendor.name}</p>
                        <p className="text-xs text-faint">{vendor.category}</p>
                      </div>
                      {vendor.phone && (
                        <a
                          href={`tel:${vendor.phone.replace(/\D/g, "")}`}
                          className="shrink-0 text-sm text-brick hover:underline"
                        >
                          {formatPhone(vendor.phone)}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>
        )}
      </div>
    </>
  );
}

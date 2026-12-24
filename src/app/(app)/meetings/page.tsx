import Link from "next/link";
import { AgendaPreview } from "@/components/agenda-preview";
import { Badge, EmptyState, PageHeader } from "@/components/ui";
import { formatMeetingDate } from "@/lib/format";
import { getPublishedMeetings } from "@/lib/queries";

export const metadata = { title: "Meetings" };

function groupByYear(list: Awaited<ReturnType<typeof getPublishedMeetings>>) {
  const groups = new Map<string, typeof list>();
  for (const meeting of list) {
    const year = meeting.meetingDate.slice(0, 4);
    const bucket = groups.get(year) ?? [];
    bucket.push(meeting);
    groups.set(year, bucket);
  }
  return [...groups.entries()].sort((a, b) => b[0].localeCompare(a[0]));
}

export default async function MeetingsPage() {
  const meetingList = await getPublishedMeetings();
  const byYear = groupByYear(meetingList);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeader
        eyebrow="Archive"
        title="Board meetings"
        lead="Meeting agendas and summaries."
      />

      {meetingList.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No meetings posted yet"
            body="Once the board publishes a meeting record it will show up here, newest first."
          />
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {byYear.map(([year, items]) => (
            <section key={year}>
              <h2 className="eyebrow border-b border-line pb-2">{year}</h2>
              <ul className="divide-y divide-line">
                {items.map((meeting) => (
                  <li key={meeting.id}>
                    <Link
                      href={`/meetings/${meeting.slug}`}
                      className="group block py-5 transition-colors hover:bg-surface/60"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h3 className="font-medium group-hover:text-brick">
                            {meeting.title}
                          </h3>
                          {meeting.type !== "board" && (
                            <Badge tone="moss">{meeting.type}</Badge>
                          )}
                        </div>
                        <span className="shrink-0 text-xs text-faint">
                          {meeting.summary ? "Summary posted" : "No summary yet"}
                        </span>
                      </div>
                      <p className="mt-0.5 text-sm text-faint">
                        {formatMeetingDate(meeting.meetingDate)}
                        {meeting.location ? ` · ${meeting.location}` : ""}
                      </p>
                      {meeting.details && (
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {meeting.details}
                        </p>
                      )}
                      {meeting.agenda && (
                        <AgendaPreview agenda={meeting.agenda} limit={4} />
                      )}
                    </Link>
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

import Link from "next/link";
import { AgendaPreview } from "@/components/agenda-preview";
import { Markdown } from "@/components/markdown";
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
                  <li key={meeting.id} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-medium">
                          <Link
                            href={`/meetings/${meeting.slug}`}
                            className="transition-colors hover:text-brick"
                          >
                            {meeting.title}
                          </Link>
                        </h3>
                        {meeting.type !== "board" && (
                          <Badge tone="moss">{meeting.type}</Badge>
                        )}
                      </div>
                      {meeting.summary && (
                        <span className="shrink-0 text-xs text-faint">
                          Summary posted
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm text-faint">
                      {formatMeetingDate(meeting.meetingDate)}
                      {meeting.location ? ` · ${meeting.location}` : ""}
                    </p>
                    {meeting.agendaSummary && (
                      <div className="mt-2 text-sm text-muted">
                        <Markdown>{meeting.agendaSummary}</Markdown>
                      </div>
                    )}
                    {meeting.agenda && (
                      <AgendaPreview agenda={meeting.agenda} limit={4} />
                    )}
                    <Link
                      href={`/meetings/${meeting.slug}`}
                      className="mt-3 inline-block text-sm text-brick hover:underline"
                    >
                      Open the record &rarr;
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

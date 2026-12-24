import Link from "next/link";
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
        lead="The agenda going in and what was decided coming out. No transcripts - just the record."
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
                      className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 transition-colors hover:bg-surface/60"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h3 className="font-medium group-hover:text-brick">
                            {meeting.title}
                          </h3>
                          {meeting.type !== "board" && (
                            <Badge tone="moss">{meeting.type}</Badge>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm text-faint">
                          {formatMeetingDate(meeting.meetingDate)}
                          {meeting.location ? ` · ${meeting.location}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 text-xs text-faint">
                        {meeting.agenda && <span>Agenda</span>}
                        {meeting.agenda && meeting.summary && <span>·</span>}
                        {meeting.summary && <span>Summary</span>}
                      </div>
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

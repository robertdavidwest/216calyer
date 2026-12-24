import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui";
import { Markdown } from "@/components/markdown";
import { formatMeetingDate } from "@/lib/format";
import { getMeetingBySlug } from "@/lib/queries";

export async function generateMetadata({
  params,
}: PageProps<"/meetings/[slug]">) {
  const { slug } = await params;
  const meeting = await getMeetingBySlug(slug);
  return { title: meeting?.title ?? "Meeting" };
}

export default async function MeetingPage({
  params,
}: PageProps<"/meetings/[slug]">) {
  const { slug } = await params;
  const meeting = await getMeetingBySlug(slug);

  if (!meeting || !meeting.published) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/meetings"
        className="text-sm text-muted transition-colors hover:text-ink"
      >
        &larr; All meetings
      </Link>

      <header className="mt-6 border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <p className="eyebrow">{formatMeetingDate(meeting.meetingDate)}</p>
          <Badge tone={meeting.type === "board" ? "neutral" : "moss"}>
            {meeting.type}
          </Badge>
        </div>
        <h1 className="display mt-2 text-3xl font-semibold sm:text-4xl">
          {meeting.title}
        </h1>
        {meeting.location && (
          <p className="mt-2 text-sm text-faint">{meeting.location}</p>
        )}
        {meeting.details && (
          <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted">
            {meeting.details}
          </p>
        )}
      </header>

      {meeting.summary && (
        <section className="mt-10">
          <h2 className="eyebrow">What was decided</h2>
          <div className="mt-3">
            <Markdown>{meeting.summary}</Markdown>
          </div>
        </section>
      )}

      {meeting.agenda && (
        <section className="mt-12 rounded-xl border border-line bg-surface/60 p-6">
          <h2 className="eyebrow">Agenda as circulated</h2>
          <div className="mt-3">
            <Markdown>{meeting.agenda}</Markdown>
          </div>
        </section>
      )}

      {!meeting.summary && !meeting.agenda && (
        <p className="mt-10 text-sm text-muted">
          This meeting record has no agenda or summary attached yet.
        </p>
      )}
    </article>
  );
}

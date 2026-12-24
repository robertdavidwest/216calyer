import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { meetings } from "@/db/schema";
import { Badge, Card, EmptyState } from "@/components/ui";
import { Button, Checkbox, Field, Input, Select, Textarea } from "@/components/form";
import { formatMeetingDate } from "@/lib/format";
import { createMeeting } from "../actions";

export const metadata = { title: "Manage meetings" };

const AGENDA_TEMPLATE = `## Agenda

1. Approve prior minutes
2. Financial report
3. Building maintenance
4. Old business
5. New business
`;

export default async function AdminMeetings() {
  const all = await getDb()
    .select()
    .from(meetings)
    .orderBy(desc(meetings.meetingDate));

  return (
    <div className="space-y-8">
      <Card>
        <details>
          <summary className="cursor-pointer select-none text-sm font-medium text-brick">
            + New meeting record
          </summary>
          <form action={createMeeting} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title">
                <Input name="title" required placeholder="Monthly board meeting" />
              </Field>
              <Field label="Date">
                <Input name="meetingDate" type="date" required />
              </Field>
              <Field label="Type">
                <Select name="type" defaultValue="board">
                  <option value="board">Board</option>
                  <option value="annual">Annual</option>
                  <option value="special">Special</option>
                </Select>
              </Field>
              <Field label="Location">
                <Input name="location" placeholder="Lobby / Zoom" />
              </Field>
            </div>
            <Field label="Details" hint="A line or two of context, shown on the cards wherever this meeting is listed. Plain text.">
              <Textarea name="details" rows={2} />
            </Field>
            <Field label="Agenda" hint="Markdown supported.">
              <Textarea name="agenda" rows={8} defaultValue={AGENDA_TEMPLATE} />
            </Field>
            <Field label="Summary and decisions" hint="Markdown supported. Leave blank until after the meeting.">
              <Textarea name="summary" rows={8} />
            </Field>
            <Checkbox name="published" label="Visible to residents" />
            <Button type="submit">Create record</Button>
          </form>
        </details>
      </Card>

      {all.length === 0 ? (
        <EmptyState
          title="No meeting records yet"
          body="Create the first one above. You can post the agenda before the meeting and add the summary afterwards."
        />
      ) : (
        <ul className="divide-y divide-line">
          {all.map((meeting) => (
            <li key={meeting.id}>
              <Link
                href={`/admin/meetings/${meeting.id}`}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4 hover:bg-surface/60"
              >
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-medium">{meeting.title}</span>
                    {!meeting.published && <Badge tone="brick">Draft</Badge>}
                    {meeting.type !== "board" && (
                      <Badge tone="moss">{meeting.type}</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-faint">
                    {formatMeetingDate(meeting.meetingDate)}
                  </p>
                </div>
                <span className="text-xs text-faint">
                  {meeting.summary ? "Summary added" : "No summary yet"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

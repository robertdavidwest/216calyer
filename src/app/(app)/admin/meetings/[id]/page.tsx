import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { meetings } from "@/db/schema";
import { Card } from "@/components/ui";
import { Button, Checkbox, Field, Input, Select, Textarea } from "@/components/form";
import { deleteMeeting, updateMeeting } from "../../actions";

export const metadata = { title: "Edit meeting" };

export default async function EditMeeting({
  params,
}: PageProps<"/admin/meetings/[id]">) {
  const { id } = await params;
  const rows = await getDb()
    .select()
    .from(meetings)
    .where(eq(meetings.id, Number(id)))
    .limit(1);

  const meeting = rows[0];
  if (!meeting) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/meetings"
          className="text-sm text-muted hover:text-ink"
        >
          &larr; All records
        </Link>
        {meeting.published && (
          <Link
            href={`/meetings/${meeting.slug}`}
            className="text-sm text-brick hover:underline"
          >
            View as resident &rarr;
          </Link>
        )}
      </div>

      <Card>
        <form action={updateMeeting} className="space-y-4">
          <input type="hidden" name="id" value={meeting.id} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <Input name="title" required defaultValue={meeting.title} />
            </Field>
            <Field label="Date">
              <Input
                name="meetingDate"
                type="date"
                required
                defaultValue={meeting.meetingDate}
              />
            </Field>
            <Field label="Type">
              <Select name="type" defaultValue={meeting.type}>
                <option value="board">Board</option>
                <option value="annual">Annual</option>
                <option value="special">Special</option>
              </Select>
            </Field>
            <Field label="Location">
              <Input name="location" defaultValue={meeting.location ?? ""} />
            </Field>
          </div>
          <Field label="Details" hint="A line or two of context, shown on the cards wherever this meeting is listed. Plain text.">
            <Textarea
              name="details"
              rows={2}
              defaultValue={meeting.details ?? ""}
            />
          </Field>
          <Field label="Agenda" hint="Markdown supported.">
            <Textarea name="agenda" rows={10} defaultValue={meeting.agenda ?? ""} />
          </Field>
          <Field label="Summary and decisions" hint="Markdown supported.">
            <Textarea
              name="summary"
              rows={12}
              defaultValue={meeting.summary ?? ""}
            />
          </Field>
          <Checkbox
            name="published"
            label="Visible to residents"
            defaultChecked={meeting.published}
          />
          <Button type="submit">Save changes</Button>
        </form>
      </Card>

      <form action={deleteMeeting}>
        <input type="hidden" name="id" value={meeting.id} />
        <Button type="submit" variant="danger">
          Delete this record
        </Button>
      </form>
    </div>
  );
}

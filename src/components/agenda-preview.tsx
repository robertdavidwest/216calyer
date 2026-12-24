import { agendaItems } from "@/lib/format";

export function AgendaPreview({
  agenda,
  limit = 3,
}: {
  agenda: string;
  limit?: number;
}) {
  const items = agendaItems(agenda);
  if (items.length === 0) return null;

  const shown = items.slice(0, limit);
  const rest = items.length - shown.length;

  return (
    <div className="mt-3">
      <p className="eyebrow">Agenda</p>
      <ul className="mt-1.5 space-y-1 text-sm leading-relaxed text-muted">
        {shown.map((item, index) => (
          <li key={`${index}-${item}`} className="flex gap-2">
            <span aria-hidden className="shrink-0 text-faint">
              &middot;
            </span>
            <span className="min-w-0">{item}</span>
          </li>
        ))}
      </ul>
      {rest > 0 && (
        <p className="mt-1.5 text-xs text-faint">
          +{rest} more {rest === 1 ? "item" : "items"}
        </p>
      )}
    </div>
  );
}

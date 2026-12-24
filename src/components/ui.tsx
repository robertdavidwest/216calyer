import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  lead,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="border-b border-line pb-8">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="display mt-2 text-3xl font-semibold sm:text-4xl">
        {title}
      </h1>
      {lead && (
        <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted">
          {lead}
        </p>
      )}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-line bg-surface p-5 ${className}`}
    >
      {children}
    </div>
  );
}

export function LinkCard({
  href,
  label,
  title,
  body,
}: {
  href: string;
  label: string;
  title: string;
  body: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-xl border border-line bg-surface p-5 transition-all hover:-translate-y-0.5 hover:border-brick/40 hover:shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)]"
    >
      <p className="eyebrow">{label}</p>
      <h3 className="display mt-2 text-lg font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
      <span className="mt-4 text-sm text-brick transition-transform group-hover:translate-x-0.5">
        Open &rarr;
      </span>
    </Link>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-surface/50 px-6 py-12 text-center">
      <p className="display text-base font-semibold">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
        {body}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "brick" | "moss";
}) {
  const tones = {
    neutral: "border-line text-muted",
    brick: "border-brick/30 bg-brick-soft text-brick",
    moss: "border-moss/30 text-moss",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

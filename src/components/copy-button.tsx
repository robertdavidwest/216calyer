"use client";

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "copied" | "failed";

export function CopyButton({
  value,
  label = "email address",
}: {
  value: string;
  label?: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    if (timer.current) clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    timer.current = setTimeout(() => setStatus("idle"), 1800);
  }

  const title =
    status === "copied"
      ? "Copied"
      : status === "failed"
        ? "Could not copy, select it instead"
        : `Copy ${label}`;

  return (
    <>
      <button
        type="button"
        onClick={copy}
        title={title}
        aria-label={title}
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-faint transition-colors hover:bg-sunken hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick"
      >
        {status === "copied" ? (
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-3.5 text-moss"
            aria-hidden
          >
            <path d="m3 8.5 3.25 3.25L13 5" />
          </svg>
        ) : status === "failed" ? (
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="size-3.5 text-brick"
            aria-hidden
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
            className="size-3.5"
            aria-hidden
          >
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" />
            <path d="M10.5 3.2A1.7 1.7 0 0 0 8.9 2H4.2A2.2 2.2 0 0 0 2 4.2v4.7c0 .75.49 1.39 1.2 1.6" />
          </svg>
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {status === "copied"
          ? `${label} copied`
          : status === "failed"
            ? `Could not copy the ${label}`
            : ""}
      </span>
    </>
  );
}

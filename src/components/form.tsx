import type { ReactNode } from "react";

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-brick focus:outline-none focus:ring-2 focus:ring-brick/20";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-faint">{hint}</span>}
    </label>
  );
}

export function Input(props: React.ComponentProps<"input">) {
  return <input {...props} className={inputClass} />;
}

export function Textarea(props: React.ComponentProps<"textarea">) {
  return <textarea {...props} className={`${inputClass} font-mono`} />;
}

export function Select(props: React.ComponentProps<"select">) {
  return <select {...props} className={inputClass} />;
}

export function Checkbox({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2.5 text-sm">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="size-4 rounded border-line accent-[var(--brick)]"
      />
      <span>{label}</span>
    </label>
  );
}

export function Button({
  children,
  variant = "primary",
  ...props
}: React.ComponentProps<"button"> & {
  variant?: "primary" | "ghost" | "danger";
}) {
  const variants = {
    primary: "bg-brick text-white hover:opacity-90",
    ghost: "border border-line text-ink hover:bg-sunken",
    danger: "border border-brick/40 text-brick hover:bg-brick-soft",
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-all disabled:opacity-50 ${variants[variant]}`}
    >
      {children}
    </button>
  );
}

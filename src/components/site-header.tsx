import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import type { Resident } from "@/db/schema";

const links = [
  { href: "/", label: "Home" },
  { href: "/payments", label: "Payments" },
  { href: "/vendors", label: "Vendors" },
  { href: "/meetings", label: "Meetings" },
];

export function SiteHeader({ resident }: { resident: Resident }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="group flex items-baseline gap-2">
          <span className="display text-lg font-semibold tracking-tight">
            216
          </span>
          <span className="text-sm text-muted group-hover:text-ink transition-colors">
            Calyer
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 sm:flex">
          {links.slice(1).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-sunken hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
          {resident.role === "admin" && (
            <Link
              href="/admin"
              className="rounded-full px-3 py-1.5 text-sm text-brick transition-colors hover:bg-brick-soft"
            >
              Manage
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3 sm:ml-0">
          <span className="hidden text-xs text-faint md:inline">
            {resident.unit ? `Unit ${resident.unit}` : resident.email}
          </span>
          <UserButton />
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto border-t border-line px-4 py-2 sm:hidden">
        {links.slice(1).map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="whitespace-nowrap rounded-full px-3 py-1.5 text-sm text-muted"
          >
            {l.label}
          </Link>
        ))}
        {resident.role === "admin" && (
          <Link
            href="/admin"
            className="whitespace-nowrap rounded-full px-3 py-1.5 text-sm text-brick"
          >
            Manage
          </Link>
        )}
      </nav>
    </header>
  );
}

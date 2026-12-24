import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

const tabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/meetings", label: "Meetings" },
  { href: "/admin/vendors", label: "Vendors" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/residents", label: "Residents" },
  { href: "/admin/settings", label: "Settings" },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="eyebrow">Board tools</p>
      <h1 className="display mt-2 text-3xl font-semibold">Manage</h1>

      <nav className="mt-6 flex gap-1 overflow-x-auto border-b border-line pb-px">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className="whitespace-nowrap rounded-t-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-sunken hover:text-ink"
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <div className="pt-8">{children}</div>
    </div>
  );
}

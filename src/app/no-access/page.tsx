import { SignOutButton } from "@clerk/nextjs";

export const metadata = { title: "No access" };

export default function NoAccessPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 px-4 text-center">
      <p className="eyebrow">216 Calyer Street</p>
      <h1 className="display text-3xl font-semibold">
        This address isn&apos;t on the resident list
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted">
        Your sign in worked, but the email you used isn&apos;t registered to a
        unit. If you&apos;re a resident, ask the board to add the address you
        actually use - or sign in again with a different one.
      </p>
      <SignOutButton>
        <button className="rounded-full border border-line px-5 py-2 text-sm transition-colors hover:bg-sunken">
          Sign out and try another email
        </button>
      </SignOutButton>
    </div>
  );
}

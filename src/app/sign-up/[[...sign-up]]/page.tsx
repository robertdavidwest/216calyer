import { SignUp } from "@clerk/nextjs";

export const metadata = { title: "Accept your invitation" };

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-16">
      <div className="text-center">
        <p className="eyebrow">216 Calyer Street</p>
        <h1 className="display mt-2 text-3xl font-semibold">
          Set up your access
        </h1>
        <p className="mt-3 max-w-sm text-sm text-muted">
          You were invited by the board. Confirm your email address and
          you&apos;re in. No password to remember.
        </p>
      </div>
      <SignUp />
    </div>
  );
}

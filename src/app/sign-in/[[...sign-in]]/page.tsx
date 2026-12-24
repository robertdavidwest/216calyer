import { SignIn } from "@clerk/nextjs";

export const metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-16">
      <div className="text-center">
        <p className="eyebrow">216 Calyer Street</p>
        <h1 className="display mt-2 text-3xl font-semibold">
          Resident sign in
        </h1>
        <p className="mt-3 max-w-sm text-sm text-muted">
          Enter the email address the board has on file and we&apos;ll send you
          a code. No password to remember.
        </p>
      </div>
      <SignIn />
    </div>
  );
}

import { clerkClient } from "@clerk/nextjs/server";

export type SignupState = "signed_up" | "not_signed_up" | "unknown";

export async function getSignupStates(
  emails: string[],
): Promise<Map<string, SignupState>> {
  const wanted = emails.map((email) => email.toLowerCase()).slice(0, 100);
  const states = new Map<string, SignupState>(
    wanted.map((email) => [email, "not_signed_up" as SignupState]),
  );
  if (wanted.length === 0) return states;

  try {
    const client = await clerkClient();
    const users = await client.users.getUserList({
      emailAddress: wanted,
      limit: 100,
    });

    for (const user of users.data) {
      for (const address of user.emailAddresses) {
        const key = address.emailAddress.toLowerCase();
        if (states.has(key)) states.set(key, "signed_up");
      }
    }

    return states;
  } catch {
    return new Map(wanted.map((email) => [email, "unknown" as SignupState]));
  }
}

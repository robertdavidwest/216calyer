import { clerkClient } from "@clerk/nextjs/server";

export type InviteState = "has_account" | "invited" | "not_invited" | "unknown";

export async function sendInvitation(email: string): Promise<void> {
  const client = await clerkClient();
  await client.invitations.createInvitation({
    emailAddress: email,
    ignoreExisting: true,
    redirectUrl: "/sign-up",
  });
}

export async function getInviteStates(
  emails: string[],
): Promise<Map<string, InviteState>> {
  const wanted = emails.map((email) => email.toLowerCase()).slice(0, 100);
  const states = new Map<string, InviteState>(
    wanted.map((email) => [email, "not_invited" as InviteState]),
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
        if (states.has(key)) states.set(key, "has_account");
      }
    }

    const invitations = await client.invitations.getInvitationList({
      status: "pending",
      limit: 100,
    });
    for (const invitation of invitations.data) {
      const key = invitation.emailAddress.toLowerCase();
      if (states.get(key) === "not_invited") states.set(key, "invited");
    }

    return states;
  } catch {
    return new Map(wanted.map((email) => [email, "unknown" as InviteState]));
  }
}

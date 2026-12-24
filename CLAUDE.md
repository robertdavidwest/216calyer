# 216 Calyer

Private resident site for the condominium at 216 Calyer Street,
Brooklyn NY 11222. Anyone can create an account; only people the board
has added to the `residents` table see anything. It is the single place
residents go for how to pay
common charges, who the building's vendors are, and what the board
decided at each meeting.

## Live deployment

| Thing | Where |
| --- | --- |
| Production site | https://216calyer.com |
| Vercel project | `robertdavidwests-projects/216calyer` |
| GitHub repo | `robertdavidwest/216calyer` (public) |
| Domain registrar and DNS | Vercel (nameservers `ns1/ns2.vercel-dns.com`) |
| Database | Neon Postgres, via the Vercel Marketplace integration |
| Auth | Clerk, via the Vercel Marketplace integration |

Pushes and merges to `main` deploy to production automatically. Every
pull request gets its own preview deployment.

`main` is protected by the repository ruleset "Protect main": a pull
request is required, force-pushes and branch deletion are blocked, and
zero approvals are required (the board president is currently the only
contributor, and nobody can approve their own PR).

## Stack

- Next.js 16.5.3, App Router, Turbopack
- React 19.3, Tailwind CSS 4
- Clerk 7 (`@clerk/nextjs`, Core 3)
- Neon Postgres with Drizzle ORM
- pnpm 11

## Access model

Access is gated twice, and the second gate is the real one.

1. **Clerk authenticates.** Sign-in is an emailed verification code.
   Passwords are disabled on both instances. `getResident()` requires
   the primary email's `verification.status` to be `verified` before it
   will match anything. Without that check the app would trust whatever
   address is marked primary, and the Backend API can mark an
   unverified address primary, which would let anyone who signs up
   claim an admin's address and inherit the role.
2. **The `residents` table authorizes.** `getResident()` in
   `src/lib/auth.ts` looks up the signed-in user's primary email and
   requires `active = true`. Anyone who authenticates but is not an
   active resident lands on `/no-access` and sees nothing. A row with no
   email is directory-only and can never authenticate, so recording a
   neighbour's unit never grants anyone access.

Consequences worth knowing:

- Removing someone means setting `residents.active = false`. It takes
  effect on their next request, even mid-session. Prefer this over
  deleting the row, so meeting and vendor history keeps its context.
- **Sign-up is open on purpose.** Clerk's Production access mode is
  **Open**, so anyone can create an account. That is the intended
  flow: the board shares the site's address with residents and they
  sign themselves up. An account on its own grants nothing, because the
  `residents` table decides what a signed-in person can see, and a
  stranger lands on `/no-access`. Do not switch this to Invite-only or
  Waitlist without being asked; it would mean nobody could sign
  themselves up.
- Clerk's **allowlist** is not used and cannot be: it is Pro-only on
  production, so the earlier allowlist code was silently doing nothing.
- Board admins are `residents.role = 'admin'`. That unlocks the admin
  area, which is labelled **Manage** in the site header.

`src/proxy.ts` (Next.js 16 renamed `middleware.ts` to `proxy.ts`) gates
every route except `/sign-in`, `/sign-up` and `/no-access`.

## Clerk: two separate instances

| Instance | Keys | Vercel environments | Frontend API |
| --- | --- | --- | --- |
| Production | `pk_live` / `sk_live` | Production | `clerk.216calyer.com` |
| Development | `pk_test` / `sk_test` | Preview, Development | `*.clerk.accounts.dev` |

They have **separate user pools and separate settings**. Turning a
setting off in one does not turn it off in the other. A session on a
preview deployment is not a session on the live site.

The production domain is set from the **Vercel** side: the Clerk
integration resource, Settings tab, "Change Configuration". Clerk's own
dashboard cannot change it for Marketplace-created apps, where the
Backend API `change_domain` call returns 403.

The production instance needs several CNAME records in the
Vercel-managed DNS zone. Clerk's Domains page lists exactly what they
should be and is the source of truth; they are deliberately not copied
here, where they would drift out of date without anyone noticing.

One related item is a decision rather than a value, so it is recorded
here: Clerk's Domains page also asks for a `_dmarc` TXT record. **Do not
add it.** The domain already has a `_dmarc` record from its Zoho mail
setup, DMARC permits exactly one record per domain, and a second one
invalidates both. The existing record already satisfies Clerk's
requirement, and Clerk verifies against it.

## Working on Clerk

Which instance you are touching depends on the key. `CLERK_SECRET_KEY`
in `.env.local` is the **Development** instance. The production keys
exist only in Vercel's Production environment and are deliberately not
pulled to a laptop, so anything that must act on the live instance is a
dashboard action unless the key is fetched for that one task.

Read the instance over the Backend API rather than guessing:

```sh
curl -s -H "Authorization: Bearer $CLERK_SECRET_KEY" \
  https://api.clerk.com/v1/instance
```

`/v1/users`, `/v1/users/count` and `/v1/allowlist_identifiers` are the
other three worth knowing.

To see what the sign-in page actually demands of a user, including
whether a password is required and its minimum length, read the
**Frontend** API environment endpoint for that instance, for example
`https://clerk.216calyer.com/v1/environment` for production. Neither the
dashboard nor the Backend API shows all of it in one place, and this is
the only way to confirm what a resident is really being asked for.

Two things that have already caused confusion:

- **The allowlist is Pro-only on production and is not used.** The
  Access mode page shows it with a `Pro` badge and the toggle off. Code
  that called `allowlistIdentifiers.createAllowlistIdentifier()` ran
  against production for weeks doing nothing, because the helper
  swallowed every error. Account creation is not restricted at all, by
  design: see the access model above. Do not reintroduce allowlist
  code.
- **Nothing in this app creates or revokes Clerk accounts.** Residents
  sign themselves up. Revoking someone is `residents.active = false`,
  which takes effect on their next request and leaves their Clerk
  account alone.
- **Do not swallow Clerk errors.** `/admin/residents` reads live
  account state per row through `getSignupStates()` in `src/lib/clerk.ts`
  and renders "Signed up", "Not yet" or "Clerk unreachable", so a
  failure is visible instead of silent. A bare `catch {}` is what hid
  the allowlist problem for the life of the project.
- **Settings do not sync between instances.** Turning passwords off on
  Development leaves them on for Production. A setting change is not
  done until it is confirmed on both.

## Warning: every environment shares one database

Production, Preview and Development all point at the same Neon database.
There is no separate staging data. Verify with `vercel env pull` against
each environment and compare `PGHOST`.

- Local development reads and writes live resident, vendor and meeting
  rows.
- A pull request's preview deployment does the same.
- `pnpm db:push` from a laptop alters the **production** schema.

Treat any destructive or schema-changing command as a production
operation. If this becomes a real constraint, the fix is a separate Neon
branch wired to the Preview and Development environments.

## Working on the database

**Schema changes go through `drizzle-kit push`, not migration files.**
There is no `drizzle/` directory, no `db:migrate`, and no migration
history to keep in order. `pnpm db:push` diffs `src/db/schema.ts`
against the live database and applies the difference. Do not introduce a
migrations folder without deciding to, because the two approaches do not
mix.

Specifics that bite:

- Drizzle refuses some changes without `--force`, including dropping a
  `NOT NULL`. `pnpm db:push --force` is the form that completes.
- `drizzle.config.ts` connects with `pg` over `DATABASE_URL_UNPOOLED`,
  not the `@neondatabase/serverless` driver the app uses. The serverless
  driver hangs indefinitely on "Pulling schema from database" through
  the pooler. The running app still uses the serverless driver; this
  applies to `drizzle-kit` only.
- `pnpm db:push` fails with `ERR_PNPM_IGNORED_BUILDS` unless
  `pnpm-workspace.yaml` lists the packages with postinstall scripts
  under `allowBuilds`. That file is load-bearing, not scaffolding.

**When new code depends on a schema change, push the schema first, then
merge.** Every environment shares the one database, so the reverse order
leaves production broken between the merge and the push.

For an ad-hoc query, write a short `tsx` script that uses `pg` and run
it with `pnpm exec dotenv -e .env.local -o -- tsx <file>`. The script
has to sit **inside** the repository: one in a temp directory cannot
resolve `pg`, which is a dependency here and not global.

Runtime access is `getDb()` in `src/db/index.ts`, lazily initialized so
that a missing `DATABASE_URL` does not crash `next build`. Do not wrap
it in a `Proxy`: libraries that inspect the client object break on one,
silently and without an error.

## Deploying and environment variables

Merging to `main` deploys to production. If the production alias does
not move after a deploy, a deployment check failed and the alias is
still on the previous build. `vercel promote <deployment-url> --yes`
moves it once the cause is cleared.

`vercel env pull .env.local` refreshes local variables. Adding one
without prompts is `vercel env add NAME <environment> --value <value>
--yes --force`. On CLI 53.3.1 that form loops for the Preview
environment: it returns `git_branch_required` and prints, as the fix,
the identical command it just rejected. Use the dashboard or a newer
CLI for Preview.

## Data model

`src/db/schema.ts`:

- `residents` - email (optional, unique), name, unit, role, active,
  clerk_user_id. Doubles as the building directory and the access list. A
  row with no email appears in the directory but can never sign in,
  because `getResident()` matches on the signed-in user's email and a
  null never matches. Give such a row an email later to grant access.
  An email cannot be changed once set, since it is the join key to
  Clerk: move someone to a new address by adding a new row and deleting
  the old one. `clerk_user_id` and `last_seen_at` are **dead columns**:
  nothing writes or reads them, so derive nothing from them.
- `meetings` - slug, title, meeting_date, type, location, details,
  agenda, summary, published. Agenda and summary are Markdown. The
  `details` column is exposed as `agendaSummary` in `schema.ts`: it is
  Markdown and renders above the parsed agenda items on every card,
  because a title alone rarely says what a meeting was about. `summary`
  is the separate after-the-fact record of what was decided. All three
  are optional, and a record with only an agenda summary is a valid
  record. Transcripts are deliberately out of scope.
- `vendors` - name, category, contact, phone, email, website,
  account_number, notes, emergency flag, sort_order, active. Grouped by
  category on the public page.
- `payment_methods` - label, provider, url, instructions, is_primary.
- `settings` - key/value, for editable page copy.

## Routes

| Route | Who | Purpose |
| --- | --- | --- |
| `/` | residents | Hero, quick links, latest meeting, emergency contacts |
| `/payments` | residents | How to pay common charges |
| `/vendors` | residents | Vendor directory grouped by category |
| `/meetings` | residents | Archive, newest first, grouped by year |
| `/meetings/[slug]` | residents | One meeting's summary and agenda |
| `/admin` | admins | Overview and counts |
| `/admin/meetings` | admins | Meeting CRUD, draft/publish |
| `/admin/vendors` | admins | Vendor table, read-only, edit link per row |
| `/admin/vendors/[id]` | admins | Edit or delete one vendor |
| `/admin/payments` | admins | Payment method table, edit link per row |
| `/admin/payments/[id]` | admins | Edit or delete one payment method |
| `/admin/residents` | admins | Directory table, read-only, with an edit link per row |
| `/admin/residents/[id]` | admins | Edit one person: name, unit, role, access, delete |
| `/admin/settings` | admins | Editable page copy |
| `/sign-in` | public | Clerk sign-in |
| `/no-access` | public | Authenticated but not a resident |

All content is edited through `/admin` in the browser. Nothing about
adding a meeting or a vendor requires touching this repository, which is
deliberate: a future board president should not need git.

## Local development

```sh
pnpm install
pnpm dev          # http://localhost:3000
pnpm build
pnpm lint
pnpm db:push      # pushes schema to Neon, see the warning above
pnpm seed:admin <email> [name] [unit]
```

Every script that needs Neon runs through `dotenv -e .env.local -o`.
The `-o` is load-bearing: a `DATABASE_URL` exported in the developer's
shell otherwise takes precedence over `.env.local`, because neither
Next.js nor dotenv-cli overrides variables already in `process.env`, and
the app silently talks to the wrong database.

`vercel env pull` refreshes `.env.local`. Secrets live in Vercel and in
Clerk, never in this repository.

## Decisions that will look odd without context

- **`cacheComponents` is off** in `next.config.ts`. Every route is
  auth-gated and per-resident, so there is nothing to prerender, and
  leaving it on failed the build rather than earning anything.
- **`proxy.ts` calls `redirectToSignIn()` rather than `auth.protect()`.**
  `protect()` depends on Clerk resolving a sign-in URL, and on the
  production instance it returned 404 for every protected route instead
  of redirecting. The explicit redirect does not depend on that
  resolution.
- **`proxy.ts` pins `signInUrl: "/sign-in"`.** Clerk otherwise reads it
  from `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, which was set on Production and
  Development but not Preview, so preview deployments sent people to
  Clerk's hosted page instead. Pinning it in code covers every
  environment and removes the env var from the critical path.
- **Every admin list is a read-only table with an edit link per row**,
  and the form lives at `/admin/<thing>/[id]`. Meetings, vendors,
  payments and residents all follow it, and new admin sections should
  too. Expanding a form in place made the list unreadable as a list.
- **`meetings.details` is read through a property called
  `agendaSummary`.** The column shipped as `details`, the field was
  renamed in the UI before anyone had typed into it, and renaming the
  column would have meant a destructive push against the shared
  production database for no gain. Drizzle maps the two, so the name a
  reader sees everywhere in `src/` is the right one.
- **`/meetings` rows are not one big link.** The title and an explicit
  "Open the record" link navigate instead. The agenda summary is
  Markdown and may contain a link, and an anchor inside an anchor is
  invalid HTML that browsers silently restructure.
- **The hero photo is a file, not a database row.** It is read from
  `public/building.jpg`, falling back to `public/building-placeholder.svg`
  if absent. Replacing the building photo is a commit, not an admin
  action.

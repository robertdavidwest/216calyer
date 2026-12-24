# 216 Calyer

Private resident site for the condominium at 216 Calyer Street,
Brooklyn NY 11222. Live at **https://216calyer.com**.

Residents sign in to find how to pay common charges, who the building's
vendors are, and what the board decided at each meeting. Board admins
edit all of it in the browser under **Manage**.

Anyone can create an account, which on its own grants nothing. What a
signed-in person can see is decided by the `residents` table, so the
board shares the address freely and adds people to the list.

For the full picture - deployment, auth model, data model, and the
decisions that look odd without context - read [CLAUDE.md](./CLAUDE.md).

## Setting up on a new machine

Nothing secret is in this repository, and `.vercel/` is gitignored, so a
fresh clone needs both a project link and an environment pull before it
can talk to anything.

```sh
# 1. Toolchain. Node 22 or newer, then:
npm i -g pnpm@11.1.2 vercel@latest

# 2. The code
git clone https://github.com/robertdavidwest/216calyer.git
cd 216calyer
pnpm install

# 3. Link this folder to the Vercel project.
#    Pick the robertdavidwests-projects scope, then the 216calyer project.
#    This writes .vercel/, which is gitignored and so is never cloned.
vercel login
vercel link

# 4. Pull the environment. Writes .env.local, which is also gitignored.
vercel env pull .env.local

# 5. Go
pnpm dev
```

Then open **http://localhost:3000**. `Ctrl-C` stops it.

Step 4 is what makes `pnpm dev`, `pnpm db:push`, `pnpm db:studio` and
`pnpm seed:admin` work. Without it every one of them fails, and
`db:push` fails in a confusing way, because `drizzle-kit` reads a
different variable than the app does.

### What .env.local has to contain

`vercel env pull` writes around thirty variables, because the Neon and
Clerk integrations provision a lot of aliases. Only four of them matter
here. If you ever have to write the file by hand, these are the ones:

| Variable | Used by | Where to get it |
| --- | --- | --- |
| `DATABASE_URL` | The app at runtime, through `getDb()` | Neon console, the **pooled** connection string |
| `DATABASE_URL_UNPOOLED` | `drizzle-kit` and `scripts/seed-admin.ts` | Neon console, the **direct** connection string |
| `CLERK_SECRET_KEY` | Clerk on the server. Read implicitly by the SDK, so it appears nowhere in the source | Clerk dashboard, API keys, **Development** instance |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk in the browser. Also implicit | Clerk dashboard, API keys, **Development** instance |

Local development uses the Clerk **Development** instance keys
(`sk_test` / `pk_test`). Do not put the production keys in `.env.local`:
the two instances have separate user pools, and the live site's sign-in
settings are not the ones you want to be testing against.

The two database variables are **not interchangeable**. The app uses the
pooled URL; `drizzle-kit` needs the unpooled one, because the Neon
serverless driver hangs forever on "Pulling schema from database"
through the pooler. `drizzle.config.ts` falls back to `DATABASE_URL` if
`DATABASE_URL_UNPOOLED` is missing, which looks like it works and then
hangs.

Everything else the pull writes is unused by this app. Leave it; it
costs nothing. Two groups look alarming and are not:

- **`AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` are Neon's, not
  Amazon's.** Neon gives every project an S3-compatible object store,
  and the S3 SDK will only read credentials from variables with those
  names, so Neon has to reuse them. `AWS_ENDPOINT_URL_S3` points at
  `...storage.*.neon.tech` and the key id starts with `nak_`, a Neon
  access key; a real AWS key starts `AKIA` or `ASIA`. They reach one
  Neon bucket and no AWS account. This app stores no files, so nothing
  reads them.
- **`PG*` and `POSTGRES_*` are aliases for the same database** the two
  `DATABASE_URL` variables already point at, written for the benefit of
  tools that expect libpq or Prisma naming. Nothing here reads them.

They are still live credentials. `.env.local` is gitignored and must
stay that way.

### Signing in locally

You will be asked to sign in, the same as production. Use an email that
has a row in the `residents` table with `active = true`, or you land on
`/no-access`. Because local development uses the Clerk Development
instance, a session on the live site is not a session here, so expect to
sign in again with an emailed code.

If no account exists on the Development instance yet, sign up with your
own address at http://localhost:3000/sign-in and then run
`pnpm seed:admin <that email> "Your Name" <unit>` to give yourself board
admin. That writes to the live database, which is also the only database.

Hot reload is on. Edit anything under `src/` and the page updates.

### Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server on port 3000, hot reload |
| `pnpm build` | Production build, the same one Vercel runs |
| `pnpm lint` | ESLint |
| `pnpm db:push` | Push `src/db/schema.ts` to Neon - see the warning below |
| `pnpm db:studio` | Drizzle Studio, a browser UI over the database |
| `pnpm seed:admin <email> [name] [unit]` | Create or promote a board admin |

Schema changes go out through `pnpm db:push`, not migration files.
There is no `drizzle/` directory and no `db:migrate`. Drizzle refuses
some changes without `--force`, including dropping a `NOT NULL`.

Every script that touches Neon runs through `dotenv -e .env.local -o`.
The `-o` is load-bearing: a `DATABASE_URL` exported in your shell
otherwise wins over `.env.local`, because neither Next.js nor dotenv-cli
overrides variables already in `process.env`, and the app then talks to
the wrong database without saying so.

## Warning: local development uses the production database

Production, Preview and Development all point at the same Neon database.
There is no separate staging data.

- `pnpm dev` reads and writes **live** resident, vendor and meeting rows.
- `pnpm db:push` alters the **production** schema.

Treat anything destructive or schema-changing as a production operation.

## Deploying

Merging a pull request to `main` deploys to production. Every pull
request gets its own preview deployment, which also talks to the live
database. `main` is protected: changes go through a pull request.

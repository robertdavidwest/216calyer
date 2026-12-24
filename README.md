# 216 Calyer

Invite-only resident site for the condominium at 216 Calyer Street,
Brooklyn NY 11222. Live at **https://216calyer.com**.

Residents sign in to find how to pay common charges, who the building's
vendors are, and what the board decided at each meeting. Board admins
edit all of it in the browser under **Manage**.

For the full picture - deployment, auth model, data model, and the
decisions that look odd without context - read [CLAUDE.md](./CLAUDE.md).

## Run it locally

```sh
pnpm install
vercel env pull .env.local   # first time, or whenever env vars change
pnpm dev
```

Then open **http://localhost:3000**. Stop the server with `Ctrl-C`.

You will be asked to sign in, the same as production. Use an email that
has a row in the `residents` table with `active = true`, or you land on
`/no-access`. Local development uses the Clerk **Development** instance,
which has its own user pool: a session on the live site is not a session
here, so expect to sign in again with an emailed code.

Hot reload is on. Edit anything under `src/` and the page updates.

### Other commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Dev server on port 3000, hot reload |
| `pnpm build` | Production build, the same one Vercel runs |
| `pnpm lint` | ESLint |
| `pnpm db:push` | Push `src/db/schema.ts` to Neon - see the warning below |
| `pnpm db:studio` | Drizzle Studio, a browser UI over the database |
| `pnpm seed:admin <email> [name] [unit]` | Create or promote a board admin |

### Environment variables

`.env.local` is not in the repository. `vercel env pull .env.local`
writes it from the Vercel project; secrets live there and in Clerk,
never in git.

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

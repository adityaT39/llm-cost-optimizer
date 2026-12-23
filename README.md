# Overtoken

Overtoken is an LLM cost optimizer: a free web app that shows teams what they spend on LLM APIs and how to cut it.
It is for engineers and founders whose API bill keeps growing. This is a take-home
project, and Meterline, the company behind the tool, is fictional.

## Quick start

You need Node.js 22 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The calculator works without any environment
variables. The rest turns on when you set these:

| Variable         | What it turns on                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`   | Saved reports and contact forms. Any Postgres works. Run `npm run db:migrate` once after setting it.            |
| `GROQ_API_KEY`   | The plain-English intake. It also needs `DATABASE_URL`, because its daily cap is counted there.                 |
| `RESEND_API_KEY` | The report email. Without it, visitors get the link on screen.                                                  |
| `EMAIL_FROM`     | The sender, on a domain verified in Resend. Without a domain, Resend only delivers to the owner of its account. |

To set them locally, copy `.env.example` to `.env.local`. For
`npm run db:migrate` and `npm run test:db`, set `DATABASE_URL` in your shell.

On Vercel, each production build updates the database before it builds the app.

## Limits

| What                           | Limit            | When it's reached                                     |
| ------------------------------ | ---------------- | ----------------------------------------------------- |
| Descriptions from one visitor  | 10 an hour       | The visitor is pointed to the form                    |
| AI calls from the whole site   | 80 a day         | The AI stops until midnight UTC. The form still works |
| Length of a description        | 1,000 characters | The box says how much to cut                          |
| Contact forms from one visitor | 5 an hour        | The visitor is asked to try again later               |
| Public links from one visitor  | 20 an hour       | The visitor is asked to try again later               |
| Emails to one address          | 3 a day          | The report is saved, and its link is shown on screen  |

- **Spend:** 80 of the largest possible AI calls cost less than $1, and a test
  checks that. The limit for the key is $5 a day.
- **Counting:** the counts live in Postgres and go up before each AI call, so
  failed calls count and simultaneous calls can't slip past. If the count can't
  be read, the AI isn't called.
- **Windows:** an hour starts on the hour and a day starts at midnight UTC, so
  someone can use two allowances back to back around the change. Two days' worth
  of AI calls still costs less than $2.
- **Visitors:** a visitor is an IP address, or a /64 network for IPv6. Addresses
  are kept only in these counters. An expired counter is deleted the next time
  any limit is checked.

## Checks

| Command                | What it does                                                                  |
| ---------------------- | ----------------------------------------------------------------------------- |
| `npm run lint`         | ESLint                                                                        |
| `npm run typecheck`    | TypeScript                                                                    |
| `npm run format:check` | Prettier                                                                      |
| `npm test`             | Unit tests                                                                    |
| `npm run test:db`      | Tests against a real Postgres. They empty it, so its name must end in `_test` |
| `npm run test:e2e`     | Browser tests. Run `npm run build` first                                      |

CI runs all of these on every pull request and every push to `main`.

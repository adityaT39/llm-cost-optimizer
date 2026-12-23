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

Open http://localhost:3000. The app works without any environment
variables.

| Variable       | What it does                                                                     |
| -------------- | -------------------------------------------------------------------------------- |
| `GROQ_API_KEY` | Turns on the plain-English intake. Without it, visitors are pointed to the form. |

To set it locally, copy `.env.example` to `.env.local`.

## Checks

| Command                | What it does                             |
| ---------------------- | ---------------------------------------- |
| `npm run lint`         | ESLint                                   |
| `npm run typecheck`    | TypeScript                               |
| `npm run format:check` | Prettier                                 |
| `npm test`             | Unit tests                               |
| `npm run test:e2e`     | Browser tests. Run `npm run build` first |

CI runs all of these on every pull request and every push to `main`.

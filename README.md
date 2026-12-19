# CodeStreak 🔥

A gamified app that teaches web development (HTML, CSS, JavaScript) with one short lesson a day.

> 🚧 Work in progress. See [docs/PLAN.md](docs/PLAN.md) for the plan.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

Lessons work without any setup. For sign-up, log-in and saved progress, follow
[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) and add your keys to `.env.local`.

## Scripts

| Command             | What it does               |
| ------------------- | -------------------------- |
| `npm run dev`       | Start the dev server       |
| `npm run build`     | Production build           |
| `npm test`          | Run unit tests (Vitest)    |
| `npm run lint`      | Lint with ESLint           |
| `npm run typecheck` | Type-check with TypeScript |
| `npm run format`    | Format code with Prettier  |

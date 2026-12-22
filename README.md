# Nullberry 🫐

**Learn web development one short lesson a day.** Nullberry is a gamified learning app for
HTML, CSS and JavaScript: you write real code in the browser, it is checked instantly, and
XP, levels, streaks and unlockable cosmetics keep you coming back.

**Live site:** [nullberry.vercel.app](https://nullberry.vercel.app)

## Features

- **64 interactive lessons** across HTML, CSS and JavaScript, from a first web page to
  projects like a pricing card, a navbar and a leaderboard
- **In-browser code editor** (CodeMirror) with a live preview and instant, specific feedback
  - HTML and CSS are checked against the rendered page (elements, attributes, computed styles)
  - JavaScript is checked with test cases run against the learner's functions
- **Accounts** with email or Google sign-in; lessons require an account
- **Progress saved on the server**: XP, levels, daily streaks and a daily XP goal
- **Unlockable cosmetics**: level-ups unlock hats, glasses and skins for the mascot Nully, plus
  profile frames, banners and titles, equipped from a wardrobe page
- **Four languages**: English, Spanish, Russian and Georgian, with fully translated lessons and
  interface
- Sound effects, animations and an interactive mascot

## Tech stack

| Area      | Tools                                                          |
| --------- | -------------------------------------------------------------- |
| Framework | Next.js (App Router, Server Components, Server Actions), React |
| Language  | TypeScript                                                     |
| Styling   | Tailwind CSS                                                   |
| Backend   | Supabase (Postgres, Auth, Row Level Security)                  |
| i18n      | next-intl                                                      |
| Content   | Lessons as JSON, validated with Zod                            |
| Testing   | Vitest, happy-dom, PGlite (real migrations in-memory)          |
| Hosting   | Vercel                                                         |

## How it is built

- **Lessons are data, not code.** Each lesson is a JSON file with text in every language,
  starter code, a reference solution and declarative checks. A schema validates every file,
  and a test proves that each solution passes its checks and each starter code fails them.
- **The server is the source of truth.** The browser reports that a lesson passed; the
  server decides how much XP it is worth, applies it once, updates the streak in the
  learner's own time zone and works out which cosmetics were unlocked. Learners can only
  equip items their level allows.
- **Database security by default.** Row Level Security lets users read only their own
  data. They can edit only their display name and settings; XP, streaks and cosmetics are
  written by the server alone. The migrations are tested against a real Postgres (PGlite).

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

Sign-up, log-in and saved progress need a Supabase project: follow
[docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) and add your keys to `.env.local`
(see `.env.example`).

| Command             | What it does               |
| ------------------- | -------------------------- |
| `npm run dev`       | Start the dev server       |
| `npm run build`     | Production build           |
| `npm test`          | Run unit tests (Vitest)    |
| `npm run lint`      | Lint with ESLint           |
| `npm run typecheck` | Type-check with TypeScript |
| `npm run format`    | Format code with Prettier  |

## How I built it

Built with [Claude Code](https://claude.com/claude-code) as an AI pair-programmer. I designed
the features, directed the implementation, and reviewed and tested every change.

## License

© 2026 luka-nijaradze. **All rights reserved.** The code is public to view as a portfolio
project only; it may not be copied, reused or redistributed. See [LICENSE](LICENSE).

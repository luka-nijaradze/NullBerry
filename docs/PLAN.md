# Nullberry — Project Plan

A gamified app that teaches HTML, CSS and JavaScript through one short lesson a day.

## 1. Key decisions (and why)

| Decision             | Choice                                                                                   | Why (plain words)                                                                                                                                                                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend              | **Supabase** (Auth + Postgres)                                                           | Login, password hashing, sessions and the database come in one free service. Less code to write and secure yourself than Prisma + your own auth. Row Level Security (RLS) means the database itself stops users reading each other's data.    |
| Editor               | **CodeMirror 6**                                                                         | Much smaller than Monaco (the VS Code editor), works on phones, easy to theme. Monaco is overkill for 10-line exercises.                                                                                                                      |
| Lesson content       | **JSON files in the repo**, validated with **Zod**                                       | Content is data, not code. Adding a lesson = adding a file. Zod catches typos in lesson files at build/test time. Both languages (en/ka) live in the same file, so a lesson can't be translated "halfway".                                    |
| Answer checking      | **Declarative checks** described in the lesson JSON, run **inside the sandboxed iframe** | The iframe has `sandbox="allow-scripts"` (no same-origin), so user code can't touch our page, cookies or Supabase session. A small checker script is injected into the preview; it runs the checks and sends results back with `postMessage`. |
| XP / levels / streak | **Pure TypeScript functions** in `lib/gamification`                                      | No database or React inside them, so they're easy to unit-test with Vitest. The server calls them when a lesson is completed.                                                                                                                 |
| Who awards XP        | **Server Action** on lesson completion                                                   | The browser only says "I passed lesson X". The server decides XP, updates the streak, and ignores repeats (XP only the first time).                                                                                                           |
| Translations         | **next-intl** with `/en/...` and `/ka/...` routes                                        | Locale in the URL = shareable links and correct SEO. UI strings in `messages/en.json` / `messages/ka.json`. Font: Noto Sans Georgian for proper Georgian glyphs.                                                                              |
| Styling              | **Tailwind CSS** + a few hand-made components                                            | No heavy UI library, so the code you show is your own.                                                                                                                                                                                        |

**Honest trade-off to mention in interviews:** checks run in the browser, so a determined user could fake a "passed" message. For a learning app that's acceptable (cheating only hurts yourself). The "next step" would be re-running the JS tests on the server.

## 2. Data model (Supabase / Postgres)

Lessons are **not** in the database — they live in JSON files. The database only stores _user progress_.

### `profiles` (one row per user)

| Field              | Type            | Notes                                                                              |
| ------------------ | --------------- | ---------------------------------------------------------------------------------- |
| `id`               | uuid, PK        | = `auth.users.id` (Supabase creates the user; a trigger creates this row)          |
| `display_name`     | text            |                                                                                    |
| `locale`           | text            | `'en'` or `'ka'`                                                                   |
| `timezone`         | text            | e.g. `'Asia/Tbilisi'` — needed so "today" means the user's today, not the server's |
| `daily_goal_xp`    | int, default 20 | user can choose 10 / 20 / 50                                                       |
| `total_xp`         | int, default 0  | stored for fast dashboard reads                                                    |
| `current_streak`   | int, default 0  |                                                                                    |
| `longest_streak`   | int, default 0  |                                                                                    |
| `last_active_date` | date, nullable  | last day a lesson was completed (user's local date)                                |
| `created_at`       | timestamptz     |                                                                                    |

Level is **not** stored — it's calculated from `total_xp` (one source of truth, no risk of them disagreeing).

### `lesson_completions`

| Field          | Type                            | Notes                                                    |
| -------------- | ------------------------------- | -------------------------------------------------------- |
| `id`           | uuid, PK                        |                                                          |
| `user_id`      | uuid, FK → profiles             |                                                          |
| `lesson_id`    | text                            | e.g. `'css-02-colors'` (matches the JSON file)           |
| `xp_earned`    | int                             |                                                          |
| `code`         | text                            | the user's passing solution (nice to show "your answer") |
| `completed_at` | timestamptz                     |                                                          |
|                | **unique (user_id, lesson_id)** | the database itself prevents double XP                   |

### `daily_activity`

| Field           | Type                            | Notes             |
| --------------- | ------------------------------- | ----------------- |
| `user_id`       | uuid, FK                        |                   |
| `activity_date` | date                            | user's local date |
| `xp_earned`     | int                             |                   |
|                 | **PK (user_id, activity_date)** |                   |

Used for the daily-goal progress ring and a small "last 7 days" flame calendar.

**RLS policies:** each table allows `select/insert/update` only where `user_id = auth.uid()`.

### Game rules (pure functions, unit tested)

- **XP per lesson:** from the lesson file (10 / 20 / 30 by difficulty).
- **Levels:** reaching level `L` needs `25 × L × (L−1)` total XP → L2 = 50, L3 = 150, L4 = 300, L8 = 1400… Finishing the whole course reaches about level 8, and every level unlocks cosmetics (see `src/lib/cosmetics`). (each level a bit longer than the last).
- **Streak:** completing a lesson on day D:
  - last active = D → no change
  - last active = D−1 → streak + 1
  - otherwise (gap or first time) → streak = 1
  - Displayed streak drops to 0 if last active is before yesterday.
- **Daily goal:** today's XP ≥ `daily_goal_xp`.

## 3. Lesson file format (example)

```json
{
  "id": "css-02-colors",
  "section": "css",
  "order": 2,
  "xp": 20,
  "title": { "en": "Colors", "ka": "ფერები" },
  "body": { "en": "Markdown explanation…", "ka": "…" },
  "exercise": {
    "language": "css",
    "instructions": { "en": "Make the h1 red.", "ka": "…" },
    "starterHtml": "<h1>Hello</h1>",
    "starterCode": "h1 {\n  \n}",
    "checks": [
      {
        "type": "computedStyle",
        "selector": "h1",
        "property": "color",
        "equals": "rgb(255, 0, 0)",
        "message": { "en": "The h1 should be red.", "ka": "…" }
      }
    ]
  }
}
```

Check types: `elementExists`, `elementCount`, `textEquals`, `attributeEquals` (HTML), `computedStyle` (CSS), `jsTest` with `{ functionName, cases: [{ args, expected }] }` (JS).

## 4. Folder structure

```
nullberry/
├─ content/lessons/            # lesson data (html/, css/, js/ — ~14 JSON files)
├─ messages/                   # UI translations: en.json, ka.json
├─ supabase/migrations/        # SQL: tables, trigger, RLS policies
├─ public/
├─ docs/screenshots/           # for the README
├─ src/
│  ├─ app/[locale]/
│  │  ├─ page.tsx                     # landing page
│  │  ├─ (auth)/login/page.tsx
│  │  ├─ (auth)/signup/page.tsx
│  │  ├─ (app)/dashboard/page.tsx     # level, XP bar, streak, goal
│  │  ├─ (app)/learn/page.tsx         # course map (3 sections)
│  │  └─ (app)/learn/[lessonId]/page.tsx
│  ├─ components/
│  │  ├─ ui/                   # Button, Card, ProgressBar…
│  │  ├─ editor/               # CodeEditor, Preview (iframe), CheckResults
│  │  └─ gamification/         # XpBar, StreakFlame, LevelBadge, GoalRing
│  ├─ lib/
│  │  ├─ content/              # load + Zod-validate lessons
│  │  ├─ checker/              # build preview doc, injected check runner, result types
│  │  ├─ gamification/         # xp.ts, level.ts, streak.ts (pure)
│  │  ├─ supabase/             # server + browser clients
│  │  └─ actions/              # completeLesson server action
│  ├─ i18n/                    # next-intl routing + request config
│  └─ middleware.ts            # locale routing + Supabase session refresh
├─ tests/                      # Vitest: gamification, checker, content validation
├─ .env.example
└─ README.md
```

## 5. Build order (each step = one small commit you can explain)

1. **Scaffold** — Next.js + TS + Tailwind, ESLint/Prettier, Vitest; first commit.
2. **Gamification logic + tests** — `level.ts`, `streak.ts`, `xp.ts` with Vitest. (No UI yet; pure logic first.)
3. **Content layer** — Zod schema, 2 sample lessons, loader, a test that validates _all_ lesson files.
4. **i18n** — next-intl, `/en` & `/ka`, language switcher, Georgian font.
   4b. **Design direction** — playful style: bright colours, chunky rounded buttons, blueberry mascot (Nully), a flame for the streak, celebration animations. Agreed before building pages.
5. **Lesson page (no login yet)** — explanation + CodeMirror + live preview iframe.
6. **Answer checker** — injected runner, `postMessage` results, HTML/CSS/JS checks + tests.
7. **Supabase** — project, migration (tables, trigger, RLS), sign up / log in / log out, protected routes.
8. **Complete lesson** — server action: save completion, award XP, update streak & daily activity.
9. **Dashboard + course map** — level, XP bar, flame, goal ring, locked/completed lessons.
10. **Write all lesson content** — 14 lessons in both languages.
11. **Polish** — responsive pass, empty/loading/error states, level-up animation, accessibility check.
12. **Deploy** — Vercel + Supabase env vars, test on phone.
13. **README** — screenshots, live link, features, stack, setup, "what I'd build next".

I will stop after each step, explain what was built, and wait for you before moving on.

# CLAUDE.md — Habit & Consistency Tracker

Working name: **habit-tracker** (display name "Habit Tracker"; not final). Keep the app name in one config constant (`src/lib/config.ts`) so it's easy to rename.

## What this is
A mobile-first habit and consistency tracker (iOS + Android). It's a personal daily-use app and a portfolio project.
Philosophy: **consistency over perfection**. Don't punish misses. Visualize honestly. Celebrate comebacks.

## Who I am / how to work with me
- I'm a full-stack developer (.NET, NestJS, React/Next.js, FastAPI). I'm newer to React Native.
- I own architecture and product decisions. **Explain significant decisions and tradeoffs** before or while making them.
- Build **incrementally, one milestone at a time**. Never generate the whole app at once.
- Prefer simple, readable code over clever abstractions. No premature generalization.
- If something in this file looks wrong or underspecified, **ask me** instead of guessing silently. State assumptions explicitly.
- Run the tests after every change to `src/domain`. Don't mark work done while tests fail.

## Stack
- Expo + React Native + TypeScript (strict) + Expo Router
- Supabase (Postgres, Auth, RLS, Edge Functions) — added in a later milestone
- TanStack Query (server state, optimistic updates, persisted offline mutation queue)
- Zustand only for small UI state
- NativeWind for styling, with design tokens in one theme file
- Zod for validation (including AI output)
- Vitest for `src/domain` unit tests
- Expo EAS for builds

## Project structure
```
src/
  app/          # Expo Router routes only — thin (Expo template convention)
  domain/       # PURE TypeScript: no React, no Supabase, no I/O. Fully unit-tested.
  features/     # today/, habits/, insights/, ai/ — screens, components, hooks
  data/         # supabase client, queries, mutations
  ui/           # design system primitives
  lib/          # date helpers, zod schemas, config
supabase/       # migrations/, functions/, tests/ (later)
```
Rule: `src/domain` must never import from React, Expo, Supabase, or anything in `features/`/`data/`.

## Product decisions (resolved — do not change without asking)
1. **Daily habits only for v1.** Every day in a habit's active period is a scheduled day. Specific-weekday and N-per-week schedules come later. Design the engine so a schedule type can be added later, but don't build it now.
2. **Archiving** stops a habit from being tracked. Archived days are **inactive**, never "missed". A habit can be unarchived; the archived gap still doesn't count as missed.
3. **Edit window:** users can mark or unmark **today and yesterday only** (in their local timezone). This also covers late-night check-ins (e.g. 12:30am → mark yesterday). No "day starts at" setting.
4. **Comeback:** a completion on a day immediately preceded by **2 or more consecutive missed** active days. Only misses **after the habit's first completion** count, so a slow start is never a comeback. Archived days are skipped (they don't add to or reset the missed run).
5. **AI:** no AI tab in v1. A "✨ Describe a habit" button in the create-habit flow and on Today. AI output is a **draft** that the user reviews before anything is saved. The core app must work fully without AI.
6. **Calendar marks:** completed days show a **filled circle or a checkmark**, chosen by a **user setting**. Never an X.
7. **Offline:** check-ins must work with no connection and sync later. This is required from day one, not polish.
8. **Navigation v1:** 3 tabs — Today, Habits, Insights (native tabs via `expo-router/native-tabs`).
9. **Archived habits show their frozen streak** as "paused at N" (the engine's `currentStreak` returns the streak as it was when archived).
10. **Calendar weeks start on Sunday** (`WEEK_STARTS_ON` in `src/lib/config.ts`; could become a user setting).

## Domain engine spec (Milestone 1)

### Dates
- Represent calendar days as ISO local-date strings `"YYYY-MM-DD"` (type alias `LocalDate`). Do day arithmetic on these strings with UTC-based helpers. **Never** use `new Date()` local-time math for day logic.
- "Today" is derived from an IANA timezone (e.g. `Africa/Lagos`) via `Intl`. The engine takes `today: LocalDate` as an **input**. It never reads the clock itself (that keeps it deterministic and testable).

### Inputs
```ts
type ActivePeriod = { start: LocalDate; end: LocalDate | null }; // end inclusive; null = still active
type HabitHistory = {
  activePeriods: ActivePeriod[];   // from creation/archive/unarchive events
  completions: LocalDate[];        // may be unsorted / contain duplicates
};
```

### Day status
For any date: `completed` | `missed` | `pending` (today, active, not yet completed) | `future` | `inactive` (outside every active period).
- Today is never `missed`; it is `pending` until it's completed.
- Completions on inactive or future dates are ignored (and should be reported by a validation helper).
- Duplicate completions count once.

### Metrics (all pure functions)
- **currentStreak:** consecutive `completed` active days ending at today (if today is completed) or at yesterday (if today is pending). Inactive days are **skipped**: they neither break nor extend the streak. *(Confirmed.)*
- **longestStreak:** same rules over the full history.
- **completionRate(range):** completed active days ÷ elapsed active days in range. Today counts in the denominator only if it's completed.
- **comebacks:** a list of `{ date, missedBefore }` where `missedBefore >= 2`, plus count and average gap.
- **monthGrid(year, month):** a status for every day, for the calendar UI.
- **canEdit(date, today):** true only for today and yesterday.

### Required test cases (minimum)
- empty history; a single completion; a completion today vs. only yesterday
- streak broken by one missed day; streak spanning a month boundary and a year boundary; leap day
- archive gap in the middle of a streak (skipped, not missed); unarchive
- duplicates and unsorted completions; completions on inactive/future dates
- comeback after exactly 1 missed day (not a comeback), after exactly 2, and after a long gap
- completion rate with today pending vs. completed
- timezone helper: same UTC instant → different `today` in `Africa/Lagos` vs `America/Los_Angeles`

## Roadmap
- **M1 Domain engine** ← current. Pure TS plus tests, no UI.
- M2 App shell: Expo Router, theme tokens, 3 tabs, mock data
- M3 Hero UI: Today list plus the habit monthly calendar, using the engine
- M4 Supabase: schema migrations, RLS (`user_id = auth.uid()` on every table) plus RLS tests, auth, CRUD
- M5 Real check-ins: optimistic toggle, undo, edit window, offline queue, reminders
- M6 AI habit creation: Edge Function → LLM → Zod-validated draft → review sheet → save
- M7 Polish and ship: accessibility, empty states, EAS builds, TestFlight / Play internal testing
- Later: other schedule types, voice input, Insights/heatmap, weekly review, AI coach, web

## Schema direction (for M4; don't build yet)
profiles (timezone, settings such as calendar mark style) · categories · habits · habit_status_events or active periods (archive/unarchive history) · habit_completions (`completed_on DATE`, `completed_at TIMESTAMPTZ`, UNIQUE(habit_id, completed_on)) · reminders. Streaks are **computed, not stored**.

## Security rules
- Never put LLM or API keys in the mobile app. AI calls go through Edge Functions only.
- RLS on every table. Validate all AI output with Zod before using it.

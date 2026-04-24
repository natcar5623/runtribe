# RunTribe

## What RunTribe is

A full social platform purpose-built for runners. Users discover run clubs and
events, follow other runners, share content, and use RunTribe as their central
hub for both online running culture AND real-world participation.

**Positioning:** "Your running life — all in one place."
**Mental model:** Instagram meets Meetup, built exclusively for runners.

## Tech stack

- **App:** React Native via Expo (iOS + Android), TypeScript strict mode
- **Backend:** Supabase (auth, Postgres, storage, realtime)
- **Navigation:** React Navigation v7 (bottom tabs + native stack)
- **State:** React hooks + Supabase client as source of truth. No global state
  library yet — revisit if prop drilling gets painful.

## Folder layout

```
runtribe/
├── App.tsx                       # Root — wires Providers + NavigationContainer
├── app.json                      # Expo config
├── screens/                      # Screen components, one file per route
├── components/                   # Reusable UI (PostCard, TribeCard, ...)
├── navigation/                   # Navigators + route param types
├── lib/                          # supabase client, theme, fakeAuth, mock data
├── hooks/                        # Data hooks (useFeed, useAuth, ...)
├── types/                        # Shared TS types + generated DB types
├── supabase/
│   └── migrations/               # SQL migrations, numbered
└── .env.example                  # Env var template (copy to .env locally)
```

Flat layout (no `src/` wrapper) per project preference.

## Core feature surface

### Home — social feed (Instagram-style scroll)
Mix of posts from followed users + tribes the user is a member of.
Chronological with light curation (tribe events boosted).

Post types: `run_recap`, `photo`, `milestone`, `event_announcement`, `welcome`, `text`.

### Bottom nav (5 tabs)
1. **Home** — feed
2. **Explore** — events / tribes / runners nearby
3. **Post** — create run recap, photo, or milestone
4. **Events** — upcoming local runs + races, RSVP, attendee list
5. **Profile** — runs logged, tribes, events, credibility stats

### Layers
- **Social:** follow, like, comment, share, stories-style recaps
- **Community:** tribes with feed + events + members + group chat; admin tools
- **Events:** discovery, one-tap RSVP, attendee list w/ pace, recurring weekly runs, post-event recap prompt
- **Identity:** stats-forward profile; consistency streak, miles, tribes,
  events attended; badges (Founding Member, streak milestones). Follower count
  is *not* the headline metric — participation is.

## Primary user journey

Discovers club on Instagram → taps link-in-bio → tribe page → signs up →
follows tribe + members → RSVPs event → attends IRL → posts run recap →
consistency streak grows → returns next week.

## Build order (screens)

1. Auth (email + eventually Google + Apple)
2. Onboarding (pace level, city, join first tribe)
3. Home feed
4. Post creation (run recap / photo / milestone)
5. Tribe page (feed + events + members tabs)
6. Event detail + RSVP
7. Explore
8. User profile
9. Admin (event creation, tribe management)

**Current status:** UI skeleton shipped with **fake auth** and mocked data.
All 9 screens walkable end-to-end. Real Supabase auth lands in **week 3** —
at that point, swap `lib/fakeAuth.tsx` → real Supabase session and swap
`lib/mockData.ts` reads → Supabase queries. The screens should not need to
change shape.

## Supabase setup

1. Create a Supabase project at https://supabase.com (free tier is fine).
2. Copy `.env.example` → `.env` and fill in:
   - `EXPO_PUBLIC_SUPABASE_URL` — project URL
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` — anon/public key (safe to ship in client; RLS enforces auth)
3. Apply the migration:
   - Via dashboard: SQL editor → paste `supabase/migrations/0001_initial_schema.sql` → run.
   - Via CLI (preferred): `npx supabase link --project-ref <ref>` then `npx supabase db push`.
4. Enable auth providers under Auth → Providers. Email is on by default.
   Google + Apple require OAuth credentials and a custom dev build
   (`expo-dev-client`) — email is fine for early dev in Expo Go.
5. Generate typed schema into `types/database.ts`:
   `npx supabase gen types typescript --project-id <ref> --schema public > types/database.ts`

## Running the app

```bash
npm start               # Metro, then scan QR in Expo Go
npm run ios             # iOS simulator (macOS only)
npm run android         # Android emulator
```

First run needs `.env` filled in — otherwise the Supabase client throws at import.

## Conventions

- **TypeScript strict.** No `any` without a comment explaining why.
- **Functional components only.**
- **Styling:** plain `StyleSheet` for now. If it gets unwieldy, consider NativeWind (Tailwind-for-RN) before a CSS-in-JS lib.
- **Data flow:** screens call hooks, hooks call the Supabase client. No direct Supabase calls inside JSX.
- **Naming:** screen files are `PascalCaseScreen.tsx` (e.g., `HomeScreen.tsx`). Components drop the suffix (`PostCard.tsx`).
- **Migrations:** numbered `NNNN_description.sql`. Never edit a migration that's been applied — add a new one.

## Design principles (from product brief)

- Social first — the feed is real and central, not an afterthought.
- Running-native — every feature is designed around running culture.
- Community depth — tribes give the feed context and purpose.
- Real-world bridge — events and recurring runs convert scroll into showing up.
- Credibility over vanity — participation metrics alongside social ones.

## Things to revisit (parked, not forgotten)

- **Native OAuth (Google/Apple):** requires `expo-dev-client` custom build + OAuth redirect URL config in Supabase.
- **Maps & geo:** current schema stores lat/lng as decimals; a PostGIS-backed
  `geography` column + GIST index would scale "runs near me" queries. Revisit
  if/when Explore perf matters.
- **Push notifications:** `expo-notifications` + device token table once we start sending event reminders / likes / follows.
- **Stories:** schema + storage bucket strategy TBD; defer until core feed ships.
- **Credibility score computation:** currently updated via triggers on run_logs
  / tribe_members / event_attendees. Streak logic (consecutive days run) is
  non-trivial and may move to a scheduled Supabase function.

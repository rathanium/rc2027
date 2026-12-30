# ReelChair (RC2027)

Talent discovery and casting for the Kannada entertainment industry. Artists build portfolios and apply to auditions; verified production houses post roles and get ranked, explainable matches.

This is the first working build: the full casting loop runs in **demo mode** with sample data (all people, houses and projects are fictional). The look follows Devru's December 2026 mockup: light, blue and violet, phone first, with a side menu on wide screens.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

On Windows PowerShell, if `npm` is blocked by the script policy, use `npm.cmd install` and `npm.cmd run dev`. Needs Node.js 20 or newer.

```bash
npm test           # matching engine and casting-loop tests
npm run build
```

Open `/login` and pick a sample account: artist (Kavya Shetty), filmmaker (Raghav Iyengar, Kaveri Talkies) or admin. Demo data lives in memory and resets when the server restarts.

The app's public name lives in `src/lib/brand.ts`; colours, font and shadows live at the top of `src/app/globals.css`. Sample dates move forward with the calendar, so the demo always has open roles.

## What works

**Artist:** Home (recommended roles, closing soon, new projects, houses to follow, categories) · Discover (search, category filter, ranked by fit) · Role page (requirements, "your fit" breakdown, apply with chosen portfolio items, save, report) · Auditions (applied / invited / saved with progress) · Activity · Profile (details, portfolio, privacy settings).

**Filmmaker:** Home (search, best fits for your roles, latest applications) · Find talent (search every artist by name, age, gender, height, location, skills, appearance, experience and availability; pick a role to rank by fit with matched and unmatched requirements, shortlist, invite; save artists)  · Projects (announce a project, add roles with full requirements) · Applications board (shortlist, invite, audition rounds, select, "not now") · artist profile with match breakdown · house profile.

**Admin:** houses and reports (read-only for now).

## Matching

`src/lib/matching.ts`. Score = 100 × Σ(weight × score) / Σ(weight), only over requirements the filmmaker set, with partial credit for near misses (age within 3 years, height within 8 cm, conversational language, adjacent body type, same-state location). Default weights: age 20, languages 20, location 15, height 15, skills 10, experience 10, body type 5, appearance 5; overridable per role. "Important" requirements are flagged, never used to hide anyone.

Rules enforced in code and tests:

- No complexion field anywhere. Appearance tags come from an allow-list; complexion terms are rejected.
- Matching ranks; it never removes or rejects artists.
- Child roles only reach guardian-managed child profiles, and a minor's application reaches the house only after a guardian approves it.

## Supabase (next step)

`supabase/migrations/0001_init.sql` holds the production schema with row-level security: contact details only after the artist approves a request, minors never public, unapproved projects visible only to their house, admin-only verification documents.

To connect:

1. Create a Supabase project (region: Mumbai, `ap-south-1`).
2. Run the migration (`supabase db push`, or paste it into the SQL editor).
3. Turn on Phone auth with an Indian SMS provider (DLT registered).
4. Copy `.env.example` to `.env.local` and fill in the keys.

Then `src/lib/store.ts` (same function signatures) is switched from the in-memory demo store to Supabase queries, and `src/lib/session.ts` to Supabase phone sign-in.

## Stack

Next.js 16 (App Router, server actions) · TypeScript · Tailwind CSS 4 · Supabase (Postgres, Auth, Storage) · Vitest. Video hosting (Mux or Cloudflare Stream) comes with uploads.

## Credits

Font: Inter Tight (SIL Open Font License, see `src/app/fonts/`). Scenes, clapperboards and portrait silhouettes are drawn in code (`src/components/art.tsx`).

Sample portfolio photos in `public/demo/` are from Unsplash (Unsplash License): `kavya-headshot.jpg` by Danie Franco, `kavya-saree.jpg` by Dibakar Roy. They stand in for the fictional artist "Kavya Shetty" until real uploads are connected.

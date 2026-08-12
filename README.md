# The Help

Map-based tool for finding nearby assistance orgs (food, shelter, healthcare, and more) — loads with everything nearby visible by default, no typing required.

## Setup

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and enable:
   - **Places API (New)**
   - **Maps JavaScript API**
   - **Geocoding API**
2. Create two API keys:
   - A **server key** for `GOOGLE_PLACES_API_KEY` — no referrer restriction needed since it's only called from server routes, but you can restrict it to your server's IP once deployed.
   - A **browser key** for `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` — restrict this one to your domain(s) (HTTP referrer restriction), since it ships in client-side JS.
3. Copy `.env.local.example` to `.env.local` and fill in both keys.
4. `npm install`
5. `npm run dev` and open [http://localhost:3000](http://localhost:3000).

Without the keys set, the app still runs — it shows a placeholder instead of the map and surfaces the missing-key error from the API routes, which is useful for confirming the rest of the UI works.

## Project structure

- `app/page.tsx` — main screen, ties location/search/filter/selection state together
- `app/api/search`, `app/api/place/[id]`, `app/api/geocode` — server routes that call Google APIs (keeps the Places key server-side)
- `lib/categories.ts` — the assistance categories and their Places search queries; add a category here without touching component code
- `lib/places.ts`, `lib/geocode.ts`, `lib/cache.ts` — Places/Geocoding API clients and an in-memory TTL cache keyed by rounded coordinates, so panning the map doesn't re-hit the (metered) Places API on every render
- `components/` — `MapView` (clustered markers), `FilterChips`, `LocationBar`, `UrgentButton`, `ResourceBottomSheet`

See `.claude/plans/` in the parent Claude session (or ask) for the full phased build plan and what's deliberately deferred (eligibility filtering, community verification, application assistance).

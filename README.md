# Movies-Zone

A premium movie and TV discovery app built with Next.js (App Router). Browse trending titles and TV series, refine the catalog with TMDB-style URL filters, explore regional collections, open detailed movie/TV and cast profiles, search the archive, save favorites, and read the site FAQ — all from one responsive, SEO-friendly app.

> **Yarn only.** Use `yarn install`, `yarn dev`, `yarn lint`, `yarn build`, and `yarn start`. `yarn.lock` is authoritative; do not use npm or reintroduce `package-lock.json`.

---

## Table of contents

- [Highlights](#highlights)
- [Design system](#design-system)
- [Screenshots](#screenshots)
- [Routes](#routes)
- [URL-driven filtering](#url-driven-filtering)
- [Rendering & data flow](#rendering--data-flow)
- [SEO](#seo)
- [Responsive behavior](#responsive-behavior)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Implementation notes](#implementation-notes)
- [Credits](#credits)

---

## Highlights

- **Landing page** — an always-rendered editorial hero with 10 autoplaying trending slides, smooth poster transitions, hover/focus pause, reduced-motion support, centered mobile dots/controls, genre explorer, and a compact teaser that sends readers to the canonical `/movies` library. Only the current and adjacent posters are mounted, so the longer carousel does not download ten images at once. No extra top padding or horizontal scrollbars.
- **Movie library (`/movies`)** — the canonical browse page with TMDB-compatible filters, sort options, URL-persisted state, active filter chips, and shared pagination. Filter and genre tiles deliberately show no counts.
- **Movie details (`/movies/[id]`)** — overview, key crew (one person per priority job first, `MAX_CREW = 8`), cast, similar titles, watch providers, favorite action, and inline trailers.
- **TV library (`/tv`)** — browsable TV index with tabs for popular, top-rated, airing-today, and on-the-air series, poster grid, and pagination.
- **TV details (`/tv/[id]`)** — series overview, series facts (first aired, seasons, episodes), cast, similar shows, watch providers, favorite action, and inline trailers.
- **Cast profiles (`/cast/[id]`)** — biography, known-for credits, filterable/sortable filmography, crew work, social/external links, and a photo gallery with lightbox.
- **Image galleries (`/images/[id]`)** — top-aligned `object-cover` tiles that keep faces visible and avoid blank side gutters.
- **Genre pages (`/category/[id]`)** — curated representative titles plus a browsable genre index.
- **Regional specials (`/special/[page]`)** — Hindi, Telugu, Tamil, Malayalam, and Kannada feeds using the same filter stack, with the language locked and `with_origin_country=IN` forced. Pagination uses `p`; invalid slugs return `404`.
- **Search** — debounced input (450 ms on the page, 300 ms in the overlay), URL-synced query, sorting, grid/list views, pagination, empty/error states, and a redesigned command overlay with quick searches and a compact mobile submit.
- **Favorites (`/favorite`)** — private, per-user favorites and watchlist backed by the signed-in TMDB account, with Favorites/Watchlist tabs, search, sorting, and grid/list views. Anonymous visitors see a login panel instead of another person's data.
- **About (`/about`)** — website information, pillars/stats, and an accessible FAQ accordion (single-open, first item open by default, `aria-expanded`, `aria-controls`, `role="region"`).
- **Not-found (`/404`)** — an on-brand editorial 404 with an oversized numeral, inline search that routes to `/search-movies/[name]`, curated detours, and `noindex` SEO.
- **Navigation** — input-like navbar search trigger with `⌘K`, mega-menu, mobile panel that fits the viewport, scrolls when tall, and closes on outside click, Escape, or link selection.
- **Videos** — trailers and clips play inline in a viewport-sized `youtube-nocookie.com` modal, never fullscreen. Escape, outside click, and the close button all dismiss it.
- **Footer** — compact two-column mobile layout, centered social icons, collection links, and the credit `Avinash Potnuru` linking to <https://avinashpotnuruportfolio.netlify.app/> in a new tab.
- **SEO** — per-route title, description, canonical URL, Open Graph/Twitter cards, and JSON-LD (`WebPage`, `FAQPage`, `CollectionPage`, movie and person schemas).
- **Performance** — Redux is not mounted in the root layout; RTK Query is scoped through `ApiProvider`, UI state is local React state, and server-only SEO helpers stay out of the client bundle. Current build reports ~78.8 kB shared First Load JS, ~131 kB on `/`, and ~89.3 kB on `/about`.

---

## Design system

| Token | Value | Use |
| --- | --- | --- |
| Navy | `#04152d` | Base background, chrome, modals |
| Slate | `#475569` | Secondary text, borders, muted UI |
| Cyan | `#51E5FF` | Primary accent, active states, links |
| Coral-red | `#F4442E` | Alerts, badges, focal accents |

- **Typography:** `Inter` for body copy, `Space Grotesk` for headings, both loaded with `next/font/google` in `src/app/layout.js`.
- **Visual language:** sharp edges, hairline borders, oversized numerals, restrained motion, asymmetric editorial layouts, and sparing accent color.
- **Imagery:** TMDB image CDN through `next/image` with optimization disabled, so production deployments load poster files directly from TMDB instead of relying on Netlify's `/_ipx` sharp runtime. Posters and profile cards use reliable sizes in both dev and production.

---

## Screenshots

Captured from the running app at **1440 × 900** except the cast mobile view (**390 × 844**). Full-size originals live in [`public/screenshots`](public/screenshots).

<table>
  <tr>
    <td align="center"><b>Landing</b><br><a href="public/screenshots/01-home.png"><img src="public/screenshots/01-home.png" width="360" alt="Movies-Zone landing page"></a></td>
    <td align="center"><b>Movie library</b><br><a href="public/screenshots/02-movies.png"><img src="public/screenshots/02-movies.png" width="360" alt="Movies library page with filters"></a></td>
  </tr>
  <tr>
    <td align="center"><b>Movie details</b><br><a href="public/screenshots/03-movie-details.png"><img src="public/screenshots/03-movie-details.png" width="360" alt="Movie details page"></a></td>
    <td align="center"><b>Cast profile</b><br><a href="public/screenshots/04-cast-profile.png"><img src="public/screenshots/04-cast-profile.png" width="360" alt="Cast profile page"></a></td>
  </tr>
  <tr>
    <td align="center"><b>Genre collection</b><br><a href="public/screenshots/05-category.png"><img src="public/screenshots/05-category.png" width="360" alt="Genre collection page"></a></td>
    <td align="center"><b>Regional special</b><br><a href="public/screenshots/06-specials.png"><img src="public/screenshots/06-specials.png" width="360" alt="Hindi regional specials page"></a></td>
  </tr>
  <tr>
    <td align="center"><b>Favorites</b><br><a href="public/screenshots/07-favorites.png"><img src="public/screenshots/07-favorites.png" width="360" alt="Favorites watchlist page"></a></td>
    <td align="center"><b>Image gallery</b><br><a href="public/screenshots/08-image-gallery.png"><img src="public/screenshots/08-image-gallery.png" width="360" alt="Movie image gallery page"></a></td>
  </tr>
  <tr>
    <td align="center"><b>Search results</b><br><a href="public/screenshots/09-search-results.png"><img src="public/screenshots/09-search-results.png" width="360" alt="Search results page"></a></td>
    <td align="center"><b>About &amp; FAQ</b><br><a href="public/screenshots/10-about.png"><img src="public/screenshots/10-about.png" width="360" alt="About page with FAQ"></a></td>
  </tr>
  <tr>
    <td align="center"><b>TV library</b><br><a href="public/screenshots/13-tv-library.png"><img src="public/screenshots/13-tv-library.png" width="360" alt="TV library page with series tabs"></a></td>
    <td align="center"><b>TV details</b><br><a href="public/screenshots/14-tv-details.png"><img src="public/screenshots/14-tv-details.png" width="360" alt="TV details page with series facts"></a></td>
  </tr>
  <tr>
    <td align="center"><b>404</b><br><a href="public/screenshots/11-404.png"><img src="public/screenshots/11-404.png" width="360" alt="Not found page"></a></td>
    <td align="center"><b>Mobile cast profile</b><br><a href="public/screenshots/12-mobile-cast.png"><img src="public/screenshots/12-mobile-cast.png" width="200" alt="Cast profile on mobile"></a></td>
  </tr>
</table>

---

## Routes

| Route | Purpose | Rendering |
| --- | --- | --- |
| `/` | Landing hero, genres, teaser library | Static |
| `/about` | Website information and FAQ | Static |
| `/movies` | Canonical movie library with URL filters | Static shell + client data |
| `/movies/[id]` | Movie details, cast, videos, favorites, watchlist, rating | SSG + ISR |
| `/cast/[id]` | Cast profile, filmography, photos | SSG + ISR |
| `/category/[id]` | Genre collection | SSG + ISR |
| `/special/[page]` | Hindi/Telugu/Tamil/Malayalam/Kannada feeds | SSG + ISR (3600 s) |
| `/images/[id]` | Movie/TV image gallery | SSG + ISR |
| `/tv` | TV library with tabs | Static shell + client data |
| `/tv/[id]` | TV details, cast, videos, favorites, watchlist, rating | SSG + ISR |
| `/search-movies/[name]` | Search results, sorting, views, pagination | SSR |
| `/favorite` | Private favorites and watchlist | Static shell + client data |
| `/404` | Not-found page | Static |

---

## URL-driven filtering

Filters are parsed from and written back to the query string, so any view can be copied from the address bar.

| Parameter | Meaning |
| --- | --- |
| `list` | Discover list: `popular`, `top_rated`, `upcoming`, or `custom` |
| `sort_by` | Sort order, e.g. `popularity.desc`, `vote_average.desc`, `title.asc` |
| `with_genres` | Comma-separated genre IDs |
| `primary_release_date.gte` / `.lte` | Release year range (`YYYY-01-01` / `YYYY-12-31`) |
| `vote_average.gte` / `.lte` | Dual-thumb rating range |
| `vote_count.gte` | Minimum vote count |
| `with_original_language` | Original language code |
| `page` / `p` | Page number (`p` on regional specials) |

- Controls use **segmented buttons** and **dual-thumb ranges**; there are no `<select>` elements in the filter panel.
- Active filters render as removable chips via `createFilterChips`.
- Specials reuse the same stack but lock `with_original_language` and always force `with_origin_country=IN`.
- Shared helpers live in `src/components/MovieFilters/constants.js`; API parameter mapping lives in `src/store/api/restApis.js`.

---

## Rendering & data flow

- **Next.js 13.5 App Router.** Routes live in `src/app`; detail, cast, image, category, and special routes use `generateStaticParams` with ISR, while search reads `params`/`searchParams` per request.
- **Scoped API layer.** `src/components/ApiProvider` wraps only pages that need RTK Query. Redux is not mounted globally in the root layout; ordinary UI state uses `useState`.
- **Server-only TMDB access.** Browser requests go to same-origin route handlers under `src/app/api`. The public read-only proxy at `/api/tmdb/[...path]` forwards an allowlist of discovery endpoints using the server-only application token. Per-user account routes live under `/api/account/*` and only accept a signed-in session.
- **TMDB authentication.** `AuthProvider` loads the session from `/api/auth/tmdb/session`. Login creates a TMDB request token, sends the user to `themoviedb.org/authenticate/{token}` with a same-origin `redirect_to`, and the callback exchanges the approved token for a v3 `session_id`. That session credential is stored in an encrypted, `HttpOnly`, `Secure`, `SameSite=Lax` cookie (`TMDB_SESSION_SECRET`, AES-256-GCM) and never reaches client JavaScript. Account calls pass the `session_id` server-side, and the account ID used for them is always derived from that cookie — never from the client.
- **Favorites, watchlist & ratings.** `FavoritesProvider` and the account hooks call `/api/account/favorites`, `/api/account/watchlist`, and `/api/account/ratings`, keeping movie cards, detail pages, and `/favorite` in sync per user. Anonymous actions redirect to TMDB login and return to the current page.
- **Server-only SEO.** Dynamic routes import `src/config/seo.js` in server page components and `generateMetadata`, keeping API helpers out of the browser bundle; JSON-LD is rendered with `src/components/JsonLd`.
- **Strict component boundaries.** Route shells, page headers, and detail heroes render on the server; only URL/filter/data-driven sections and interactive controls are client islands wrapped in `Suspense` with visible fallbacks.
- **Images.** `next/image` with `unoptimized: true`, explicit `sizes`, TMDB CDN preconnect/dns-prefetch, and object-top crops for profile/gallery faces.

---

## SEO

Every route exports App Router `metadata` or `generateMetadata`, built with `src/config/metadata.js`. It emits:

- `<title>` suffixed with `— Movies-Zone`
- meta description, robots, and optional keywords
- canonical URL from `absoluteUrl(path)` and `NEXT_PUBLIC_SITE_URL`
- Open Graph type, site name, title, description, URL, image, and image alt
- Twitter `summary_large_image` card with optional site handle
- JSON-LD via `src/components/JsonLd` and `serializeJsonLd`, which escapes `<`, `>`, and `&`

The About page combines `WebPage` and `FAQPage` schemas; movie and person routes emit their own structured data.

---

## Responsive behavior

- Layout top offset matches the navbar height (`pt-[76px] sm:pt-[88px]`) instead of a blanket desktop padding.
- Mobile nav fits 320 px+ viewports, scrolls when tall, and closes on outside click, Escape, or link selection.
- Hero carousel controls, Today/This week toggle, footer socials, and mobile icons are centered.
- Mobile cast header uses a compact 88 px portrait with alias chips near the name, full-width bio/social/external links, and a full-biography modal that never shifts the portrait.
- Desktop cast header keeps its original grid, portrait alignment, stats, sticky offset, inline bio toggle, and alias chips **below** the name (not in the same row).
- Photo gallery and filmography sidebar avoid horizontal overflow down to 320 px.
- Horizontal rows scroll but hide the visible scrollbar; the document itself never scrolls sideways.

---

## Tech stack

- Next.js 13.5.11 (App Router)
- React 18.2
- Redux Toolkit + RTK Query (scoped via `ApiProvider`)
- Tailwind CSS 3.3
- `next/image` with direct TMDB CDN delivery
- `next/font/google` for Inter and Space Grotesk
- `react-icons`
- ESLint via `next lint`
- TMDB-backed REST API and image CDN

---

## Getting started

```bash
yarn install --frozen-lockfile
yarn dev
```

Open <http://localhost:3000>.

If a build fails with stale page errors such as `PageNotFoundError` or `Ensure bailed, found path does not match ensure type (pages/app)`, stop the dev server, remove `.next`, and rebuild:

```bash
# Windows PowerShell / CMD
Remove-Item -Recurse -Force .next   # or: rmdir /s /q .next
yarn build
yarn dev
```

Stop the running dev server before `yarn build`; a production build can invalidate the dev server's `.next` output.

---

## Environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```env
# Server-only TMDB credentials (never prefix with NEXT_PUBLIC_)
TMDB_ACCESS_TOKEN=
TMDB_API_KEY=
TMDB_API_BASE_URL=https://api.themoviedb.org/3
TMDB_SESSION_SECRET=

# Optional SEO settings
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_TWITTER_HANDLE=
```

- `TMDB_ACCESS_TOKEN` is the recommended TMDB v4 API read access token. `TMDB_API_KEY` is an optional v3 fallback used only when the v4 token is empty.
- `TMDB_API_BASE_URL` defaults to `https://api.themoviedb.org/3`.
- `TMDB_SESSION_SECRET` encrypts the login cookie. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and keep it stable across deploys, or everyone is signed out.
- `NEXT_PUBLIC_SITE_URL` builds canonical and social image URLs; it falls back to `http://localhost:3000`, so set it to the deployed URL on Netlify.
- `NEXT_PUBLIC_TWITTER_HANDLE` is optional.
- `NEXT_PUBLIC_BACKEND_BASEURL` and `NEXT_PUBLIC_BACKEND_BASEURL_API_KEY` are deprecated migration variables read only on the server. Remove them once the `TMDB_*` values are configured.
- `.env.local` is gitignored. Do not overwrite the existing environment files when working in this repository.

### TMDB login setup

In your TMDB account settings, add an API application and set its authorization callback URL to `https://<your-domain>/api/auth/tmdb/callback` (use `http://localhost:3000/api/auth/tmdb/callback` for local testing). Login also sends this same URL as `redirect_to`, so it must match the deployed `NEXT_PUBLIC_SITE_URL` origin exactly. No secret is exposed to the browser: application credentials stay server-side and each visitor's TMDB session credential is stored only in the encrypted session cookie.

### Netlify deployment

Add `TMDB_ACCESS_TOKEN` (recommended) and `TMDB_SESSION_SECRET` in **Site configuration → Environment variables**. Scope them to **Functions** (and **Builds** if you use them during the build) for **all deploy contexts** (Production, Deploy previews, and Branch deploys); a variable that only exists in Production will not be available to deploy-preview builds. Environment changes require a new deploy — trigger one after saving.

Set `NEXT_PUBLIC_SITE_URL` to the site's primary URL, for example `https://movieszoneapp.netlify.app`. It is read at build time (from `netlify.toml` or the Netlify environment) and baked into the bundle, so redeploy after changing it. Login sends the browser to this origin before talking to TMDB so the `HttpOnly` login cookie and the TMDB callback stay on one host. Deploy-preview URLs redirect to this origin for authentication, and all session cookies stay scoped there.

---

## Scripts

```bash
yarn dev     # start the development server
yarn lint    # run Next.js ESLint checks
yarn build   # create a production build
yarn start   # serve the production build
```

---

## Project structure

```text
src/
├── components/
│   ├── AboutContent/       # About page content and FAQ accordion
│   ├── ApiProvider/        # Scoped RTK Query provider
│   ├── AuthProvider/       # TMDB session context, login and logout
│   ├── CastDetails/        # Cast hero, filmography, bio/photo modals
│   ├── Footer/             # Compact responsive footer + portfolio credit
│   ├── HeroBanner/         # Landing hero carousel
│   ├── Layout/             # Navbar, offset, footer shell
│   ├── MovieDetails/       # Details hero, cast, videos, favorites
│   ├── MovieFilters/       # URL filter parsing, chips, controls
│   ├── Movies/             # Shared movie grid, Today/This week toggle
│   ├── Navbar/             # Mega-menu, search trigger, mobile panel
│   ├── Pagination/         # Shared pagination
│   ├── SearchOverlay/      # ⌘K command search dialog
│   ├── JsonLd/             # JSON-LD script renderer
│   ├── Lazy/               # Client-only dynamic route shells
│   └── ...
├── app/                    # App Router routes
│   ├── layout.js           # Root layout, fonts, global metadata
│   ├── page.js             # Landing page
│   ├── movies/             # Library and movie detail routes
│   ├── search-movies/      # Search results route
│   ├── category/           # Genre collection route
│   ├── special/            # Regional collection route
│   ├── cast/               # Cast profile route
│   ├── images/             # Movie/TV gallery route
│   ├── tv/                  # TV library and TV details routes
│   ├── about/              # About and FAQ route
│   ├── favorite/           # Private favorites and watchlist route
│   └── not-found.js        # Custom 404 route
├── server/
│   ├── auth/session.js     # Encrypted session cookie helpers
│   └── tmdb/               # Server-only TMDB client and account helpers
├── config/
│   ├── about.js            # About copy and FAQs
│   ├── collections.js      # Regional specials config
│   ├── metadata.js         # App Router metadata builder
│   ├── seo.js              # Server-only metadata helpers
│   └── site.js             # Site constants and URL/JSON-LD helpers
├── hooks/
│   ├── useAccountLists.js  # Watchlist and rating hooks
│   ├── useDebounce.js
│   ├── useFavoriteToggle.js  # FavoritesProvider
│   └── useMovieFilters.js  # URL-synced filter state
├── store/api/
│   ├── accountApis.js      # Per-user account RTK Query endpoints
│   └── restApis.js         # Public TMDB RTK Query endpoints and param mapping
├── styles/globals.css
└── utilities.js
public/
└── screenshots/            # README screenshots
```

---

## Implementation notes

- **Protected UI:** avoid silent structural changes to the navbar, landing hero, global top offset, or the original desktop cast header.
- The homepage is intentionally a compact teaser; `/movies` is the canonical full library.
- The desktop cast bio uses the original inline **Read full bio / Show less** toggle; only the mobile cast header opens the biography modal.
- Key crew selects one person per priority job before filling remaining slots.
- Invalid `/special/[page]` slugs must return `404`.
- Browserlist/caniuse-lite warnings during `yarn build` are harmless.
- `yarn build` kills a running dev server; restart with `yarn dev`.
- `yarn.lock` is authoritative and `package-lock.json` is intentionally absent.
- Favorites, watchlist, and ratings are private per signed-in TMDB user; public browsing stays available without an account. Never invent a demo/shared account or trust a client-supplied account ID.
- TMDB application credentials, per-user session ids, and `TMDB_SESSION_SECRET` are server-only. Never prefix them with `NEXT_PUBLIC_` or log user credentials.

---

## Credits

- Movie data, imagery, and video metadata by [The Movie Database (TMDB)](https://www.themoviedb.org/). Movies-Zone is not affiliated with or endorsed by TMDB.
- Built by [Avinash Potnuru](https://avinashpotnuruportfolio.netlify.app/).

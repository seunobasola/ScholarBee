# ScholarBee

Scholarships and internships for Nigerian university students and recent graduates: local, regional (Africa / ECOWAS) and international, in one searchable directory. Every listing links straight to the official application page.

No accounts and no database: bookmarks are kept in the browser's `localStorage`, and submitted opportunities live in the page's memory for testing.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests (Vitest)
npm run build    # production build
```

## Live site

https://seunobasola.github.io/ScholarBee/

Every push to `main` runs the tests, builds a static export and publishes it with GitHub Actions (`.github/workflows/deploy.yml`).

One-time setup on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Without it the deploy step fails with "Ensure GitHub Pages has been enabled".

To preview the Pages build locally, build with the base path and serve the `out` folder at `/ScholarBee/`:

```bash
PAGES_BASE_PATH=/ScholarBee npm run build
```

## Guidance form

The **Ask for guidance** page (`/guidance`) sends students' questions through [Formspree](https://formspree.io), which emails them to you; replying to the email answers the student. To connect it, create a form on Formspree and paste its ID (the part after `/f/`) into `FORMSPREE_FORM_ID` in `src/config/contact.js`. Until then the page shows that the form is being set up.

## Stack

- **Next.js 16.5.2** (App Router, Turbopack) and **React 19.3.1**, in plain JavaScript
- Plain CSS with variables (`src/app/globals.css`), mobile-first, system fonts so pages load fast on mobile data
- **Vitest** for the data, filtering and form-validation logic

## Features

- **Search** by keyword, organisation or country, plus quick-filter pills (All, Scholarships, Internships, STEM, Tech, In Nigeria, Remote)
- **Closing soon**: the next dated deadlines, with a countdown worked out on the device
- **Filters**: type, scope, sector and academic level, plus remote / online only
- **Grid or grouped by sector** views
- **Save** opportunities to a Saved tab (no account; stays on the device)
- **Detail view** with eligibility, benefits, deadline notes and a scam warning
- **Submit an opportunity** form with validation (session only, until there is a back end)

## Folder structure

| Path | What it holds |
| --- | --- |
| `src/app/` | `layout.jsx` (header, footer, metadata), `page.jsx`, `globals.css`, `icon.svg` |
| `src/components/` | Reusable UI: `OpportunityExplorer` (page state), `SiteHeader`, `SearchHero`, `ClosingSoon`, `Results`, `OpportunityCard`, `OpportunityDetail`, `SubmitOpportunity`, `Dialog`, `Field`, `Badges`, `Deadline`, `ApplyLink`, `SaveButton`, `Icon` |
| `src/data/taxonomy.js` | Types, scopes, sectors, academic levels and filter pills |
| `src/data/opportunities.js` | Hand-checked opportunities with official URLs, plus approved agent finds |
| `src/data/discovered.js` | Opportunities found by the discovery agent, each `pending`, `approved` or `rejected` |
| `src/lib/` | Pure logic: search, filters, sorting, grouping, deadlines (`opportunities.js`), form validation (`submission.js`) and checks for agent finds (`discovery.js`), with tests |
| `scripts/` | The discovery agent (`discover.mjs`) and the review command (`review.mjs`) |
| `src/hooks/` | `useSavedIds` (localStorage bookmarks) and `useToday` (today's date on the device) |

## Keeping the data honest

Seed URLs and deadlines were checked on 18 December 2026. A `deadline` is only filled in when a current date was found. `deadlineIsEstimate` marks dates based on past cycles, and `deadlineNote` explains rolling or closed rounds. Re-check before each new application season.

## Finding new opportunities with the AI agent

A Claude-powered agent searches the web for new scholarships and internships. It confirms each one on its official page and suggests it for the site. Nothing goes live until you approve it.

1. **Sign in to the Claude API once.** Run `ant auth login`, or set `ANTHROPIC_API_KEY`. This uses a Claude Console account, which is separate from claude.ai, and each run is billed to it.
2. **Run the agent:** `npm run discover`. Add `-- --max 10` to ask for more finds, or `-- "engineering master's in Germany"` to steer the search. Each find is checked against the site's data rules, compared with existing listings and link-tested, then saved to `src/data/discovered.js` as `pending`. The run ends with a list of finds and an approximate cost.
3. **Review:** `npm run review` lists the pending finds. Open each official link yourself, then run `npm run review -- approve <id>` or `npm run review -- reject <id>`. Rejected finds stay in the file, so the agent never suggests them again.
4. **Publish:** commit `src/data/discovered.js`. Approved finds then appear alongside the hand-checked listings.

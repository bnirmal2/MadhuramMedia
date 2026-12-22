# Madhuram Media (மதுரம் மீடியா)

Premium Tamil-first digital magazine with optional English translation, built on **Next.js 16 (App Router)**, **Payload CMS 3.x**, **Supabase Postgres (`pg_trgm`)**, **Supabase Storage (S3 adapter)**, and **Tailwind CSS v4**.

## Key Features
- **Tamil-first bilingual UX**: `<html lang="ta">` by default with a one-click `தமிழ் | EN` toggle, localized Payload fields (`ta` default, `en` optional with automatic fallback), and a polite fallback notice + Google Translate link for untranslated articles.
- **Calm editorial design**: Warm ivory/deep ink/maroon/muted gold CSS tokens, full light & dark mode, self-hosted `Noto Serif Tamil` headlines and `Mukta Malar` body (`>=18px`, `line-height: 1.8`, no letter-spacing or forced uppercase on Tamil), sticky horizontal category nav on mobile, spacious multi-column layout on desktop.
- **Editorial CMS (`/admin`)**:
  - Roles: `admin`, `editor`, `author` (enforced server-side + version history up to 25 revisions).
  - Categories (`தமிழ்`, `சினிமா`, `ஆன்மீகம்`, `சமூகம்`), each with 5 editable subcategories.
  - Draft, Live Preview, Submit for Review, Schedule (IST-aware via Payload Jobs Queue + Vercel Cron), Publish, Unpublish.
  - Homepage Manager with automatic fill and strict cross-section deduplication.
- **Audio & TTS**: Pluggable provider interface (`azure`, `google`, `sarvam`, `mock`), sentence-boundary chunker respecting UTF-8 byte limits, pure-TS MP3 concatenator (serverless-safe), pronunciation rules, staleness hash detection, monthly character cap + logs, manual MP3 override, and an accessible player with AI voice labelling.
- **SEO & Analytics**: Canonical URLs, Open Graph, `NewsArticle` & `BreadcrumbList` JSON-LD, `sitemap.xml`, `news-sitemap.xml`, `rss.xml`, `robots.txt`, consent-gated GA4, Search Console verification meta, and Postgres `pg_trgm` Tamil search.
- **Future extension points**: Clean typed stubs in `src/components/future/extension-points.ts` for video, podcasts, newsletters, ads, and subscriptions.

## Quick Start

1. **Install dependencies** (recommended Node `>=24.22.3` or `22.23.5+` per Payload 3.97 engines):
   ```powershell
   npm install --legacy-peer-deps
   ```
2. **Configure environment**:
   ```powershell
   Copy-Item .env.example .env.local
   ```
   Fill in `DATABASE_URI` (Supabase Transaction Pooler port `6543`), `DATABASE_DIRECT_URI` (port `5432`), `S3_*` credentials, `PAYLOAD_SECRET`, `PREVIEW_SECRET`, and `CRON_SECRET`.
3. **Apply SQL extension & daily views table** (once after initial schema creation):
   ```powershell
   psql $env:DATABASE_DIRECT_URI -f src/migrations/sql/001_pg_trgm_and_views.sql
   ```
4. **Seed 5 individual logins, 4×5 taxonomy, and sample Tamil/English content**:
   ```powershell
   npm run seed
   ```
   *(All seeded articles are visibly marked as sample `மாதிரி உள்ளடக்கம்`.)*
5. **Run locally**:
   ```powershell
   npm run dev
   ```
   - Reader site: `http://localhost:3000`
   - CMS Admin: `http://localhost:3000/admin`

## Verification Commands
```powershell
npm run typecheck
npm run lint
npm test
npm run build
npx playwright test
```

## Vercel Cron Note (Scheduling)
- **Vercel Pro**: `vercel.json` runs `/api/payload-jobs/run` every 5 minutes with `Authorization: Bearer $CRON_SECRET`.
- **Vercel Hobby**: Cron is limited to once daily. Either switch `schedule` in `vercel.json` to `0 0 * * *` or use an external scheduler (e.g., cron-job.org / GitHub Actions) sending `GET /api/payload-jobs/run` with `Authorization: Bearer <CRON_SECRET>` every 5 minutes.

## Documentation
- [Tamil Editorial Guide](docs/editorial-guide-ta.md)
- [Backup & Restore Runbook](docs/backup-and-restore.md)

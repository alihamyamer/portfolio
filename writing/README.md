# Writing & Substack Sync

The `/writing` section syncs with [Ali's Substack](https://alihamyamer.substack.com) and also supports local Markdown essays in this folder.

## How Substack Sync Works

1. **Live ISR Sync (Zero-Maintenance)**:
   - `/writing` and `/writing/[slug]` fetch the latest public RSS feed (`/feed`) and archive metadata (`/api/v1/archive`) from `https://alihamyamer.substack.com` (configurable via `SUBSTACK_URL` / `NEXT_PUBLIC_SUBSTACK_URL`), caching responses for 15 minutes in Next.js Data Cache.
   - Clicking **Sync Now** on `/writing` (or sending `POST /api/writing/sync`) triggers an immediate refresh and cache revalidation.
   - If Substack is temporarily unreachable, the site seamlessly serves the Zod-validated `data/writing.json` snapshot.

2. **Automated Repository Sync (GitHub Actions)**:
   - `.github/workflows/sync-writing.yml` runs every 6 hours (and on manual `workflow_dispatch` or pushes to `writing/`), executes `npm run sync:writing`, validates `data/writing.json` with Zod (`npm run validate:writing`) and `npm run build`, and opens/updates a reviewable PR on `automation/sync-writing-data`.

3. **Writing Locally & Importing to Substack**:
   - You can also write Markdown essays directly in `writing/<slug>.md` (copy `writing/_template.md` to get started; files starting with `_` and `README.md` are ignored).
   - Local essays appear on `/writing` and in the portfolio RSS feed at `/writing/feed.xml` (with full `<content:encoded>` HTML), which you can import directly in **Substack Dashboard → Settings → Import → RSS Feed**. Once published on Substack with the same slug, Substack's canonical metadata takes over automatically without duplicating the post.

## Local Commands

```bash
# Sync latest essays from Substack (and any writing/*.md files) into data/writing.json
npm run sync:writing

# Validate data/writing.json and local Markdown files offline against the Zod schema
npm run validate:writing
```

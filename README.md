# Portfolio

A personal portfolio site featuring a Writing section synced with Substack, an automated Resume-to-About sync pipeline, and a Training Dashboard connected to Strava.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (or the port shown in the terminal).

## Writing & Substack Sync

The `/writing` section automatically stays synced with [Ali's Substack](https://alihamyamer.substack.com):

- **Live ISR Sync**: Fetches recent essays and metadata from Substack's RSS feed and public archive endpoint, revalidating every 15 minutes (with fallback to `data/writing.json`).
- **On-Demand Refresh**: Click **Sync Substack** on `/writing` or call `POST /api/writing/sync` to refresh immediately.
- **Repository Snapshot & CI Pipeline**: Run `npm run sync:writing` locally (or let `.github/workflows/sync-writing.yml` run every 6 hours) to keep `data/writing.json` updated and validated via Zod (`npm run validate:writing`).
- **Local Markdown & Substack Import**: Add Markdown files in `writing/*.md` (see `writing/README.md`) to publish locally and expose them at `/writing/feed.xml` for Substack RSS import.

Optional environment variables:

```
SUBSTACK_URL=https://alihamyamer.substack.com
WRITING_SYNC_SECRET=<optional_bearer_token_for_post_sync_endpoint>
```

## Strava API Setup

To connect the Training Dashboard to Strava:

### 1. Create a Strava API Application

1. Go to [Strava API Settings](https://www.strava.com/settings/api)
2. Log in and create a new application
3. Set **Authorization Callback Domain** to `localhost` (for dev) or your production domain
4. Note your **Client ID** and **Client Secret**

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your Strava credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```
STRAVA_CLIENT_ID=<your_client_id>
STRAVA_CLIENT_SECRET=<your_client_secret>
STRAVA_REDIRECT_URI=http://localhost:3000/api/auth/strava/callback
```

Use `http://localhost:3001/api/auth/strava/callback` if your dev server runs on port 3001.

For production, set `STRAVA_REDIRECT_URI` to `https://yourdomain.com/api/auth/strava/callback` and add `yourdomain.com` as the Authorization Callback Domain in Strava.

### 3. Restart the Dev Server

Restart `npm run dev` after adding `.env.local` so Next.js loads the variables.

### 4. Connect Strava

1. Visit `/dashboard`
2. Click "Connect Strava"
3. Authorize on Strava
4. You should see your training volume and sport breakdown

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `GET /api/auth/strava` returns 500 | Set `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REDIRECT_URI` in `.env.local` |
| Redirect fails or shows error | Ensure redirect URI matches Strava app settings exactly |
| Callback with `?error=token_exchange` | Check client secret; retry quickly (code expires) |
| "Not connected" after auth | Check browser allows cookies; verify redirect URI domain |
| Empty activities but "Connected" | Try "Last 90 days" or "YTD"; verify Strava has activities |

# Upcoming Races Intake & CI Sync

Update upcoming goal races on `/races` and `/dashboard` by providing plain-English input to the CI pipeline.

## Ways to Provide Race Input

### 1. GitHub Actions Workflow Dispatch (Recommended)

1. Open **Actions -> Sync Upcoming Races** in GitHub.
2. Click **Run workflow** and enter your race update in the **input** field — for example:
   - `Add Whistler Alpine Meadows 50K on September 25, 2027 in Whistler (https://whistleralpinemeadows.com/)`
   - `Remove BMO Marathon and update Knee Knacker to July 10, 2027`
   - `Replace upcoming races with: BMO Marathon (May 2, 2027, Vancouver) and Ironman Canada (August 29, 2027, Ottawa)`
3. GitHub Actions runs `npm run sync:races`, validates `data/races.json` against `RacesDataSchema`, verifies `npm run build`, and opens/updates a Pull Request on `automation/sync-races-data` with a Vercel Preview Deployment.

### 2. File Intake in `races/`

You can also drop or update a `.md`, `.txt`, `.docx`, or `.pdf` note in this directory and push to `main`. `README.md` is ignored by the sync script and GitHub Actions trigger.

## Local Commands

```bash
# Validate data/races.json offline against the Zod schema
npm run validate:races

# Sync upcoming races locally from inline input (requires ANTHROPIC_API_KEY)
ANTHROPIC_API_KEY=sk-ant-... npm run sync:races -- --input "Add Vancouver Sun Run on April 18, 2027 in Vancouver"
```

# Master Resume Intake

Drop or update your latest resume in this directory to trigger the automated About Me sync pipeline.

## Supported Formats

- `.pdf` (`.pdf` files extracted via `unpdf`)
- `.docx` (Word documents extracted via `mammoth`)
- `.md` or `.txt` (plain Markdown or text)

`README.md` in this folder is ignored by the sync script and GitHub Actions trigger. When multiple resume files are present, `scripts/sync-about-from-resume.ts` selects the most recently modified supported file (or you can pass `--file resume/<filename>`).

## How the Pipeline Works

1. Push an updated resume file in `resume/` to `main` (or manually run the **Sync About Data from Resume** workflow in GitHub Actions).
2. GitHub Actions runs `npm run sync:about`, which extracts text from the resume and merges structured updates into `data/about.json` using Claude structured tool output (`ANTHROPIC_API_KEY`).
3. The workflow validates `data/about.json` against the Zod schema (`npm run validate:about`) and runs `npm run build` (`next build`) to confirm there are no schema or build errors.
4. A Pull Request is opened (or updated) on `automation/sync-about-data` with a summary of changed sections, triggering a Vercel Preview Deployment for visual review before merging.

## Local Commands

```bash
# Validate data/about.json offline against the Zod schema
npm run validate:about

# Run a local sync from the newest file in resume/ (requires ANTHROPIC_API_KEY)
ANTHROPIC_API_KEY=sk-ant-... npm run sync:about
```

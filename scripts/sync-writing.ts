import fs from 'node:fs';
import path from 'node:path';
import { fetchSubstackWriting, normalizeSubstackUrl } from '../lib/substack';
import { loadLocalMarkdownPosts, mergeWritingPosts } from '../lib/writing';
import { WritingDataSchema, type WritingData } from '../lib/writing-schema';

const ROOT_DIR = path.resolve(__dirname, '..');
const WRITING_JSON_PATH = path.join(ROOT_DIR, 'data', 'writing.json');
const SYNC_SUMMARY_PATH = path.join(ROOT_DIR, '.writing-sync-summary.md');

interface CliArgs {
  validateOnly: boolean;
  substackUrl?: string;
}

function parseCliArgs(argv: string[]): CliArgs {
  let validateOnly = false;
  let substackUrl: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--validate-only') {
      validateOnly = true;
    } else if (arg === '--url' && argv[i + 1]) {
      substackUrl = argv[i + 1];
      i += 1;
    }
  }

  return { validateOnly, substackUrl };
}

function loadAndValidateCurrentWriting(): WritingData {
  if (!fs.existsSync(WRITING_JSON_PATH)) {
    throw new Error(`Missing data file: ${WRITING_JSON_PATH}`);
  }
  const rawContent = fs.readFileSync(WRITING_JSON_PATH, 'utf8');
  const parsedJson: unknown = JSON.parse(rawContent);
  return WritingDataSchema.parse(parsedJson);
}

function stripTimestamp(data: WritingData): Omit<WritingData, 'lastSyncedAt'> {
  const { lastSyncedAt: _ignored, ...rest } = data;
  return rest;
}

function summarizeChanges(previous: WritingData, updated: WritingData): string[] {
  const previousSlugs = new Set(previous.posts.map((p) => p.slug));
  const updatedSlugs = new Set(updated.posts.map((p) => p.slug));

  const added = updated.posts.filter((p) => !previousSlugs.has(p.slug));
  const removed = previous.posts.filter((p) => !updatedSlugs.has(p.slug));
  const modified = updated.posts.filter((p) => {
    if (!previousSlugs.has(p.slug)) return false;
    const prev = previous.posts.find((item) => item.slug === p.slug);
    return JSON.stringify(prev) !== JSON.stringify(p);
  });

  const bullets: string[] = [];
  if (added.length > 0) {
    bullets.push(
      `- **New essays (${added.length})**: ${added
        .map((p) => `[${p.title}](${p.canonicalUrl})`)
        .join(', ')}`
    );
  }
  if (modified.length > 0) {
    bullets.push(
      `- **Updated essays (${modified.length})**: ${modified
        .map((p) => p.title)
        .join(', ')}`
    );
  }
  if (removed.length > 0) {
    bullets.push(
      `- **Removed essays (${removed.length})**: ${removed
        .map((p) => p.title)
        .join(', ')}`
    );
  }
  if (
    JSON.stringify(previous.publication) !== JSON.stringify(updated.publication)
  ) {
    bullets.push(
      `- **Publication metadata**: Updated \`${updated.publication.name}\` (${updated.publication.url})`
    );
  }

  return [
    `Synced \`data/writing.json\` with [${updated.publication.name}](${updated.publication.url}) at \`${updated.lastSyncedAt}\` (${updated.posts.length} total essays).`,
    '',
    '### Sync Summary',
    ...(bullets.length > 0 ? bullets : ['- No essay changes detected.']),
  ];
}

async function main(): Promise<void> {
  const args = parseCliArgs(process.argv.slice(2));
  const currentWriting = loadAndValidateCurrentWriting();
  const localPosts = loadLocalMarkdownPosts();

  if (args.validateOnly) {
    console.log(
      `Validated data/writing.json (${currentWriting.posts.length} synced posts, ${localPosts.length} local markdown posts, lastSyncedAt: ${currentWriting.lastSyncedAt}).`
    );
    return;
  }

  const targetUrl = normalizeSubstackUrl(
    args.substackUrl || currentWriting.publication.url
  );
  console.log(`Syncing writing from Substack (${targetUrl})...`);

  const liveSubstack = await fetchSubstackWriting({
    substackUrl: targetUrl,
  });

  const mergedPosts = mergeWritingPosts(
    liveSubstack.posts,
    currentWriting.posts,
    localPosts
  );

  const nextWriting: WritingData = WritingDataSchema.parse({
    lastSyncedAt: new Date().toISOString(),
    publication: liveSubstack.publication,
    posts: mergedPosts,
  });

  const hasContentChanges =
    JSON.stringify(stripTimestamp(currentWriting)) !==
    JSON.stringify(stripTimestamp(nextWriting));

  if (!hasContentChanges) {
    console.log('No content changes detected between Substack and data/writing.json.');
    return;
  }

  fs.writeFileSync(
    WRITING_JSON_PATH,
    `${JSON.stringify(nextWriting, null, 2)}\n`,
    'utf8'
  );

  const summaryLines = summarizeChanges(currentWriting, nextWriting);
  const summaryMarkdown = `${summaryLines.join('\n')}\n`;

  fs.writeFileSync(SYNC_SUMMARY_PATH, summaryMarkdown, 'utf8');

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `## Substack Writing Sync Summary\n\n${summaryMarkdown}\n`,
      'utf8'
    );
  }

  console.log(`Updated data/writing.json:\n${summaryMarkdown}`);
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Unexpected Substack sync failure',
    error
  );
  process.exit(1);
});

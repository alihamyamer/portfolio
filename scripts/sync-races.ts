import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import mammoth from 'mammoth';
import { extractText } from 'unpdf';
import {
  RACES_JSON_SCHEMA,
  RacesDataSchema,
  type Race,
  type RacesData,
} from '../lib/races-schema';

const ROOT_DIR = path.resolve(__dirname, '..');
const RACES_INTAKE_DIR = path.join(ROOT_DIR, 'races');
const RACES_JSON_PATH = path.join(ROOT_DIR, 'data', 'races.json');
const SYNC_SUMMARY_PATH = path.join(ROOT_DIR, '.sync-summary.md');
const SUPPORTED_EXTENSIONS = new Set(['.md', '.txt', '.docx', '.pdf']);

interface CliArgs {
  validateOnly: boolean;
  inputText?: string;
  explicitFile?: string;
}

function parseCliArgs(argv: string[]): CliArgs {
  let validateOnly = false;
  let inputText: string | undefined;
  let explicitFile: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--validate-only') {
      validateOnly = true;
    } else if (arg === '--input' && argv[i + 1] !== undefined) {
      inputText = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--input=')) {
      inputText = arg.slice('--input='.length);
    } else if (arg === '--file' && argv[i + 1] !== undefined) {
      explicitFile = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--file=')) {
      explicitFile = arg.slice('--file='.length);
    }
  }

  return { validateOnly, inputText, explicitFile };
}

const EXTENSION_PRIORITY: Record<string, number> = {
  '.md': 4,
  '.txt': 3,
  '.docx': 2,
  '.pdf': 1,
};

function getEffectiveModifiedMs(fullPath: string): number {
  const stats = fs.statSync(fullPath);
  try {
    const statusOut = execFileSync(
      'git',
      ['status', '--porcelain', '--', fullPath],
      { cwd: ROOT_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    if (statusOut.length > 0) {
      return stats.mtimeMs;
    }
    const logOut = execFileSync(
      'git',
      ['log', '-1', '--format=%ct', '--', fullPath],
      { cwd: ROOT_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    const commitEpochSec = Number(logOut);
    if (Number.isFinite(commitEpochSec) && commitEpochSec > 0) {
      return commitEpochSec * 1000;
    }
  } catch {
    // Fall back to filesystem mtime outside a git repository
  }
  return stats.mtimeMs;
}

function findLatestRacesFile(explicitFile?: string): string | null {
  if (explicitFile) {
    const resolved = path.resolve(ROOT_DIR, explicitFile);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Specified races input file not found: ${resolved}`);
    }
    return resolved;
  }

  if (!fs.existsSync(RACES_INTAKE_DIR)) {
    return null;
  }

  const candidates = fs
    .readdirSync(RACES_INTAKE_DIR)
    .filter((entry) => {
      if (entry.toLowerCase() === 'readme.md' || entry.startsWith('.')) {
        return false;
      }
      const ext = path.extname(entry).toLowerCase();
      return SUPPORTED_EXTENSIONS.has(ext);
    })
    .map((entry) => {
      const fullPath = path.join(RACES_INTAKE_DIR, entry);
      const ext = path.extname(entry).toLowerCase();
      return {
        fullPath,
        isFile: fs.statSync(fullPath).isFile(),
        modifiedMs: getEffectiveModifiedMs(fullPath),
        extPriority: EXTENSION_PRIORITY[ext] || 0,
      };
    })
    .filter((item) => item.isFile)
    .sort(
      (a, b) => b.modifiedMs - a.modifiedMs || b.extPriority - a.extPriority
    );

  return candidates.length > 0 ? candidates[0].fullPath : null;
}

function normalizePdfGlyphs(raw: string): string {
  return raw
    .replace(/\uE081/g, '(')
    .replace(/\uE082/g, ')')
    .replace(/\uE088/g, '-')
    .replace(/\uE092/g, ':')
    .replace(/\uE09D/g, '+')
    .replace(/[\uE000-\uF8FF]/g, '');
}

async function extractFileText(filePath: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  const buffer = fs.readFileSync(filePath);

  if (ext === '.pdf') {
    const result = await extractText(new Uint8Array(buffer), {
      mergePages: true,
    });
    return normalizePdfGlyphs(result.text).trim();
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  if (ext === '.md' || ext === '.txt') {
    return buffer.toString('utf8').trim();
  }

  throw new Error(`Unsupported races input file extension: ${ext}`);
}

interface ResolvedRaceInput {
  text: string;
  sourceLabel: string;
  inlinePreview?: string;
}

async function resolveRaceInput(args: CliArgs): Promise<ResolvedRaceInput> {
  const rawInline = (args.inputText ?? process.env.RACE_UPDATE_INPUT ?? '').trim();
  if (rawInline.length > 0) {
    const preview =
      rawInline.length > 300 ? `${rawInline.slice(0, 297)}...` : rawInline;
    return {
      text: rawInline,
      sourceLabel: 'manual input',
      inlinePreview: preview,
    };
  }

  const explicitFile =
    args.explicitFile || process.env.INPUT_RACES_FILE?.trim() || undefined;
  const racesFilePath = findLatestRacesFile(explicitFile);
  if (racesFilePath) {
    const relativePath = path.relative(ROOT_DIR, racesFilePath);
    const extracted = await extractFileText(racesFilePath);
    if (!extracted) {
      throw new Error(`Extracted empty text from ${relativePath}`);
    }
    return {
      text: extracted,
      sourceLabel: `\`${relativePath}\``,
    };
  }

  throw new Error(
    'No race update input provided. Pass `--input "<instructions>"`, set `RACE_UPDATE_INPUT`, or add a `.md`/`.txt`/`.docx`/`.pdf` file in `races/`.'
  );
}

function loadAndValidateCurrentRaces(): RacesData {
  if (!fs.existsSync(RACES_JSON_PATH)) {
    throw new Error(`Missing data file: ${RACES_JSON_PATH}`);
  }
  const rawContent = fs.readFileSync(RACES_JSON_PATH, 'utf8');
  const parsedJson: unknown = JSON.parse(rawContent);
  return RacesDataSchema.parse(parsedJson);
}

function stripLastUpdated(data: RacesData): Omit<RacesData, 'lastUpdated'> {
  const { lastUpdated: _ignored, ...rest } = data;
  return rest;
}

function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function normalizeRacesData(raw: unknown, todayIso: string): RacesData {
  if (
    typeof raw !== 'object' ||
    raw === null ||
    !('races' in raw) ||
    !Array.isArray((raw as { races: unknown }).races)
  ) {
    return RacesDataSchema.parse(raw);
  }

  const rawRaces = (raw as { races: unknown[] }).races;
  const normalizedRaces = rawRaces.map((entry, idx) => {
    if (typeof entry !== 'object' || entry === null) {
      return entry;
    }
    const r = entry as Record<string, unknown>;
    return {
      ...r,
      id: String(idx + 1),
      name: typeof r.name === 'string' ? r.name.trim() : r.name,
      date: typeof r.date === 'string' ? r.date.trim() : r.date,
      location: typeof r.location === 'string' ? r.location.trim() : r.location,
      url: typeof r.url === 'string' ? normalizeUrl(r.url) : r.url,
    };
  });

  return RacesDataSchema.parse({
    ...(raw as Record<string, unknown>),
    lastUpdated: todayIso,
    races: normalizedRaces,
  });
}

function summarizeChanges(
  previous: RacesData,
  updated: RacesData,
  input: ResolvedRaceInput
): string[] {
  const prevByKey = new Map<string, Race>();
  for (const r of previous.races) {
    prevByKey.set(r.name.trim().toLowerCase(), r);
  }

  const nextByKey = new Map<string, Race>();
  for (const r of updated.races) {
    nextByKey.set(r.name.trim().toLowerCase(), r);
  }

  const changes: string[] = [];

  for (const r of updated.races) {
    const key = r.name.trim().toLowerCase();
    const prev = prevByKey.get(key);
    if (!prev) {
      changes.push(`- **Added**: ${r.name} — ${r.date} (${r.location})`);
    } else if (
      prev.name !== r.name ||
      prev.date !== r.date ||
      prev.location !== r.location ||
      prev.url !== r.url
    ) {
      changes.push(`- **Updated**: ${r.name} — ${r.date} (${r.location})`);
    }
  }

  for (const r of previous.races) {
    const key = r.name.trim().toLowerCase();
    if (!nextByKey.has(key)) {
      changes.push(`- **Removed**: ${r.name} — ${r.date} (${r.location})`);
    }
  }

  if (changes.length === 0) {
    changes.push('- **Reordered**: Updated chronological order of races.');
  }

  const currentListLines =
    updated.races.length > 0
      ? updated.races.map((r) => {
          const title = r.url ? `[${r.name}](${r.url})` : r.name;
          return `- ${title} — ${r.date} • ${r.location}`;
        })
      : ['- _No upcoming races currently scheduled._'];

  const promptSection = input.inlinePreview
    ? ['', `> ${input.inlinePreview.replace(/\r?\n/g, '\n> ')}`]
    : [];

  return [
    `Synced \`data/races.json\` from ${input.sourceLabel} on \`${updated.lastUpdated}\`.`,
    ...promptSection,
    '',
    '### Race Changes',
    ...changes,
    '',
    `### Resulting Upcoming Races (${updated.races.length})`,
    ...currentListLines,
  ];
}

interface AnthropicContentBlock {
  type: string;
  name?: string;
  input?: unknown;
  text?: string;
}

interface AnthropicMessagesResponse {
  content?: AnthropicContentBlock[];
  stop_reason?: string | null;
  error?: {
    type?: string;
    message?: string;
  };
}

async function generateStructuredRacesData(
  userInputText: string,
  currentRaces: RacesData,
  todayIso: string
): Promise<RacesData> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      'ANTHROPIC_API_KEY environment variable is required to run upcoming races sync.'
    );
  }

  const model = process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5';
  const baseUrl = (
    process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1'
  ).replace(/\/+$/, '');

  const systemPrompt = [
    'You maintain the structured JSON data (`data/races.json`) powering the Upcoming Goal Races section on a personal portfolio and training dashboard.',
    'Given the existing `data/races.json` and the owner\'s latest race update input, call `save_races_data` with an updated JSON object adhering strictly to the schema.',
    '',
    'Rules:',
    '1. Interpret the owner\'s input faithfully: apply additions, edits, removals, or full list replacements as requested. If the input asks to add, edit, or remove specific races, keep all other existing races intact. If the input provides a complete replacement schedule or asks to clear past/all races, update the list accordingly.',
    '2. Never invent races that are neither in the existing `data/races.json` nor requested in the user input.',
    '3. Order `races` chronologically from earliest upcoming race date to latest.',
    '4. Assign sequential string IDs `"1"`, `"2"`, `"3"`, ... matching the sorted array order.',
    '5. Format `date` in clean human-readable Month Day, Year style matching existing entries (e.g. `"May 3, 2026"`, `"July 11, 2026"`, `"September 20, 2026"`), or `"Month Year"` / `"TBD"` only when an exact day is unavailable.',
    '6. Keep `location` concise (city or region, e.g. `"Vancouver"`, `"North Vancouver"`, `"Tri-Cities"`). Use `"TBD"` only if location is not given and cannot be confidently inferred from a well-known race name.',
    '7. For `url`: preserve existing URLs for unchanged/updated races unless a new URL is given. If the user provides a URL, normalize it to `https://...`. If no URL is provided, use the official canonical `https://...` website only when well-known and unambiguous; otherwise set `url` to `""` instead of guessing.',
    '8. Preserve unchanged race fields verbatim to avoid unnecessary diff churn.',
    `9. Today's date is "${todayIso}". Set \`lastUpdated\` to "${todayIso}".`,
  ].join('\n');

  const userPrompt = [
    '=== CURRENT data/races.json ===',
    JSON.stringify(currentRaces, null, 2),
    '',
    '=== RACE UPDATE INPUT ===',
    userInputText,
  ].join('\n');

  const response = await fetch(`${baseUrl}/messages`, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      temperature: 0.1,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      tools: [
        {
          name: 'save_races_data',
          description:
            'Output structured Upcoming Goal Races data matching the schema.',
          input_schema: RACES_JSON_SCHEMA,
        },
      ],
      tool_choice: { type: 'tool', name: 'save_races_data' },
    }),
  });

  const payload = (await response.json()) as AnthropicMessagesResponse;

  if (!response.ok) {
    const errMsg = payload.error?.message || response.statusText;
    throw new Error(`Anthropic API error (${response.status}): ${errMsg}`);
  }

  if (payload.stop_reason === 'max_tokens') {
    throw new Error(
      'Anthropic response hit max_tokens before completing structured output.'
    );
  }

  const toolUseBlock = payload.content?.find(
    (block) => block.type === 'tool_use' && block.name === 'save_races_data'
  );
  if (!toolUseBlock || toolUseBlock.input === undefined) {
    throw new Error('Claude did not return a save_races_data tool_use block.');
  }

  const rawInput: unknown =
    typeof toolUseBlock.input === 'string'
      ? JSON.parse(toolUseBlock.input)
      : toolUseBlock.input;

  return normalizeRacesData(rawInput, todayIso);
}

async function main(): Promise<void> {
  const args = parseCliArgs(process.argv.slice(2));
  const currentRaces = loadAndValidateCurrentRaces();

  if (args.validateOnly) {
    if (args.explicitFile) {
      findLatestRacesFile(args.explicitFile);
    }
    console.log(
      `Validated data/races.json (lastUpdated: ${currentRaces.lastUpdated}, races: ${currentRaces.races.length}).`
    );
    return;
  }

  const resolvedInput = await resolveRaceInput(args);
  const todayIso = new Date().toISOString().slice(0, 10);

  console.log(
    `Syncing upcoming races from ${resolvedInput.sourceLabel} via Anthropic Messages API...`
  );
  const finalRaces = await generateStructuredRacesData(
    resolvedInput.text,
    currentRaces,
    todayIso
  );

  const hasContentChanges =
    JSON.stringify(stripLastUpdated(currentRaces)) !==
    JSON.stringify(stripLastUpdated(finalRaces));

  if (!hasContentChanges) {
    console.log('No content changes detected for data/races.json.');
    return;
  }

  fs.writeFileSync(
    RACES_JSON_PATH,
    `${JSON.stringify(finalRaces, null, 2)}\n`,
    'utf8'
  );

  const summaryLines = summarizeChanges(currentRaces, finalRaces, resolvedInput);
  const summaryMarkdown = `${summaryLines.join('\n')}\n`;

  fs.writeFileSync(SYNC_SUMMARY_PATH, summaryMarkdown, 'utf8');

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `## Upcoming Races Sync Summary\n\n${summaryMarkdown}\n`,
      'utf8'
    );
  }

  console.log(`Updated data/races.json:\n${summaryMarkdown}`);
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Unexpected races sync failure',
    error
  );
  process.exit(1);
});

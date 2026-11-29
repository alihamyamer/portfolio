import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import mammoth from 'mammoth';
import { extractText } from 'unpdf';
import {
  ABOUT_JSON_SCHEMA,
  AboutDataSchema,
  type AboutData,
} from '../lib/about-schema';

const ROOT_DIR = path.resolve(__dirname, '..');
const RESUME_DIR = path.join(ROOT_DIR, 'resume');
const ABOUT_JSON_PATH = path.join(ROOT_DIR, 'data', 'about.json');
const SYNC_SUMMARY_PATH = path.join(ROOT_DIR, '.sync-summary.md');
const SUPPORTED_EXTENSIONS = new Set(['.pdf', '.docx', '.md', '.txt']);

interface CliArgs {
  validateOnly: boolean;
  explicitFile?: string;
}

function parseCliArgs(argv: string[]): CliArgs {
  let validateOnly = false;
  let explicitFile: string | undefined;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--validate-only') {
      validateOnly = true;
    } else if (arg === '--file' && argv[i + 1]) {
      explicitFile = argv[i + 1];
      i += 1;
    }
  }

  return { validateOnly, explicitFile };
}

const EXTENSION_PRIORITY: Record<string, number> = {
  '.pdf': 4,
  '.docx': 3,
  '.md': 2,
  '.txt': 1,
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

function findLatestResumeFile(explicitFile?: string): string {
  if (explicitFile) {
    const resolved = path.resolve(ROOT_DIR, explicitFile);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Specified resume file not found: ${resolved}`);
    }
    return resolved;
  }

  if (!fs.existsSync(RESUME_DIR)) {
    throw new Error(`Resume intake directory not found: ${RESUME_DIR}`);
  }

  const candidates = fs
    .readdirSync(RESUME_DIR)
    .filter((entry) => {
      if (entry.toLowerCase() === 'readme.md' || entry.startsWith('.')) {
        return false;
      }
      const ext = path.extname(entry).toLowerCase();
      return SUPPORTED_EXTENSIONS.has(ext);
    })
    .map((entry) => {
      const fullPath = path.join(RESUME_DIR, entry);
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

  if (candidates.length === 0) {
    throw new Error(
      `No supported resume file (.pdf, .docx, .md, .txt) found in ${RESUME_DIR}`
    );
  }

  return candidates[0].fullPath;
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

async function extractResumeText(filePath: string): Promise<string> {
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

  throw new Error(`Unsupported resume file extension: ${ext}`);
}

function loadAndValidateCurrentAbout(): AboutData {
  if (!fs.existsSync(ABOUT_JSON_PATH)) {
    throw new Error(`Missing data file: ${ABOUT_JSON_PATH}`);
  }
  const rawContent = fs.readFileSync(ABOUT_JSON_PATH, 'utf8');
  const parsedJson: unknown = JSON.parse(rawContent);
  return AboutDataSchema.parse(parsedJson);
}

function stripLastUpdated(data: AboutData): Omit<AboutData, 'lastUpdated'> {
  const { lastUpdated: _ignored, ...rest } = data;
  return rest;
}

function summarizeChanges(
  previous: AboutData,
  updated: AboutData,
  resumeRelativePath: string
): string[] {
  const changedSections: string[] = [];

  if (JSON.stringify(previous.whoIAm) !== JSON.stringify(updated.whoIAm)) {
    changedSections.push(
      `- **Who I Am**: Updated bio narrative (${updated.whoIAm.paragraphs.length} paragraphs)`
    );
  }
  if (
    JSON.stringify(previous.skillGroups) !== JSON.stringify(updated.skillGroups)
  ) {
    const totalSkills = updated.skillGroups.reduce(
      (sum, group) => sum + group.skills.length,
      0
    );
    changedSections.push(
      `- **Skills**: Updated ${updated.skillGroups.length} skill groups (${totalSkills} total skills)`
    );
  }
  if (
    JSON.stringify(previous.experience) !== JSON.stringify(updated.experience)
  ) {
    changedSections.push(
      `- **Experience**: Synced ${updated.experience.length} roles (${updated.experience
        .map((e) => `${e.role} @ ${e.company}`)
        .join(', ')})`
    );
  }
  if (
    JSON.stringify(previous.education) !== JSON.stringify(updated.education)
  ) {
    changedSections.push(
      `- **Education**: Synced ${updated.education.length} education entries`
    );
  }
  if (
    JSON.stringify(previous.volunteering) !==
    JSON.stringify(updated.volunteering)
  ) {
    changedSections.push(
      `- **Volunteering**: Synced ${updated.volunteering.length} volunteering entries`
    );
  }

  return [
    `Synced \`data/about.json\` from \`${resumeRelativePath}\` on \`${updated.lastUpdated}\`.`,
    '',
    '### Changed Sections',
    ...(changedSections.length > 0
      ? changedSections
      : ['- No section changes detected.']),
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

async function generateStructuredAboutData(
  resumeText: string,
  currentAbout: AboutData,
  todayIso: string
): Promise<AboutData> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      'ANTHROPIC_API_KEY environment variable is required to run resume extraction.'
    );
  }

  const model = process.env.ANTHROPIC_MODEL || 'claude-haiku-4-5';
  const baseUrl = (
    process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1'
  ).replace(/\/+$/, '');

  const systemPrompt = [
    'You maintain the structured JSON data (`data/about.json`) powering a personal portfolio About Me page.',
    'Given the latest Master Resume text and the existing `data/about.json`, call `save_about_data` with an updated JSON object adhering strictly to the schema.',
    '',
    'Rules:',
    '1. Update `experience`, `skillGroups`, `education`, and `volunteering` accurately from facts in the Master Resume. Never fabricate employers, dates, metrics, or credentials.',
    '2. Order `experience` and `volunteering` from most recent to oldest.',
    '3. Keep `skillGroups` organized with `"highlight"` variant for high-level Core Competencies and `"neutral"` variant for technical/data tools.',
    '4. In `whoIAm.paragraphs`, maintain a natural first-person ("I\'m...") portfolio voice. Preserve personal out-of-work details from the existing `whoIAm` (such as endurance/triathlon training and community mentorship) unless contradicted, while updating titles, location, or professional focus if the resume reflects changes.',
    '5. If the Master Resume carries the exact same facts as a section in the existing JSON, preserve the existing wording verbatim to avoid unnecessary diff churn.',
    `6. Set \`lastUpdated\` to "${todayIso}".`,
  ].join('\n');

  const userPrompt = [
    '=== CURRENT data/about.json ===',
    JSON.stringify(currentAbout, null, 2),
    '',
    '=== MASTER RESUME TEXT ===',
    resumeText,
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
      max_tokens: 4096,
      temperature: 0.1,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
      tools: [
        {
          name: 'save_about_data',
          description:
            'Output structured About Me portfolio data matching the schema.',
          input_schema: ABOUT_JSON_SCHEMA,
        },
      ],
      tool_choice: { type: 'tool', name: 'save_about_data' },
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
    (block) => block.type === 'tool_use' && block.name === 'save_about_data'
  );
  if (!toolUseBlock || toolUseBlock.input === undefined) {
    throw new Error('Claude did not return a save_about_data tool_use block.');
  }

  const rawInput: unknown =
    typeof toolUseBlock.input === 'string'
      ? JSON.parse(toolUseBlock.input)
      : toolUseBlock.input;

  return AboutDataSchema.parse(rawInput);
}

async function main(): Promise<void> {
  const args = parseCliArgs(process.argv.slice(2));
  const currentAbout = loadAndValidateCurrentAbout();
  const resumePath = findLatestResumeFile(args.explicitFile);
  const resumeRelativePath = path.relative(ROOT_DIR, resumePath);

  if (args.validateOnly) {
    console.log(
      `Validated data/about.json (lastUpdated: ${currentAbout.lastUpdated}) and found resume source ${resumeRelativePath}.`
    );
    return;
  }

  console.log(`Extracting text from ${resumeRelativePath}...`);
  const resumeText = await extractResumeText(resumePath);
  if (!resumeText) {
    throw new Error(`Extracted empty text from ${resumeRelativePath}`);
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  console.log('Syncing structured About Me data via Anthropic Messages API...');
  const extractedAbout = await generateStructuredAboutData(
    resumeText,
    currentAbout,
    todayIso
  );

  const hasContentChanges =
    JSON.stringify(stripLastUpdated(currentAbout)) !==
    JSON.stringify(stripLastUpdated(extractedAbout));

  if (!hasContentChanges) {
    console.log(
      'No content changes detected between master resume and data/about.json.'
    );
    return;
  }

  const finalAbout: AboutData = AboutDataSchema.parse({
    ...extractedAbout,
    lastUpdated: todayIso,
  });

  fs.writeFileSync(
    ABOUT_JSON_PATH,
    `${JSON.stringify(finalAbout, null, 2)}\n`,
    'utf8'
  );

  const summaryLines = summarizeChanges(
    currentAbout,
    finalAbout,
    resumeRelativePath
  );
  const summaryMarkdown = `${summaryLines.join('\n')}\n`;

  fs.writeFileSync(SYNC_SUMMARY_PATH, summaryMarkdown, 'utf8');

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `## About Me Sync Summary\n\n${summaryMarkdown}\n`,
      'utf8'
    );
  }

  console.log(`Updated data/about.json:\n${summaryMarkdown}`);
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Unexpected sync failure',
    error
  );
  process.exit(1);
});

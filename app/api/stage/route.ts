import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import {
  buildHostedPrompt,
  buildPlan,
  formatStageError,
  parseStageInput,
  regionFromUnknown,
} from '@/lib/staging/plan';
import { STYLE_IDS, type StageInput, type StyleId } from '@/lib/staging/types';

export const runtime = 'nodejs';

const MAX_BYTES = 12 * 1024 * 1024;
const HOSTED_MODEL = process.env.STAGING_IMAGE_MODEL || 'gpt-image-1';

function providerPayload() {
  const hosted = Boolean(process.env.OPENAI_API_KEY);
  return {
    provider: hosted ? 'hosted' : 'on-device',
    model: hosted ? HOSTED_MODEL : null,
  } as const;
}

export async function GET() {
  return NextResponse.json(providerPayload());
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get('content-type') ?? '';

  try {
    if (contentType.includes('multipart/form-data')) {
      return await handleHosted(request);
    }

    const payload = await request.json();
    const input = parseStageInput(payload);
    return NextResponse.json(buildPlan(input));
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: formatStageError(error) }, { status: 400 });
    }
    const message = error instanceof Error ? error.message : 'Could not stage that photo.';
    const status = message === 'Choose a photo under 12 MB.' ? 413 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

async function handleHosted(request: NextRequest) {
  const form = await request.formData();
  const input = inputFromForm(form);
  const plan = buildPlan(input);

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ ...plan, fallback: true });
  }

  const file = form.get('image');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Attach the room photo.' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Choose a photo under 12 MB.' }, { status: 413 });
  }
  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'That file is not a photo.' }, { status: 400 });
  }

  try {
    const bytes = await editWithHostedModel(file, buildHostedPrompt(input));
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store',
        'X-Staging-Provider': 'hosted',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The hosted model did not return a photo.';
    return NextResponse.json({ ...plan, fallback: true, warning: message });
  }
}

function inputFromForm(form: FormData): StageInput {
  let regionJson: unknown = null;
  const regionRaw = form.get('region');
  if (typeof regionRaw === 'string') {
    try {
      regionJson = JSON.parse(regionRaw);
    } catch {
      regionJson = null;
    }
  }
  const region = regionFromUnknown(regionJson);
  if (!region) {
    throw new Error('Paint region is empty.');
  }

  const styleRaw = form.get('style');
  const style =
    typeof styleRaw === 'string' && (STYLE_IDS as readonly string[]).includes(styleRaw)
      ? (styleRaw as StyleId)
      : null;

  return parseStageInput({
    roomType: form.get('roomType'),
    style,
    operation: form.get('operation'),
    paintHex: emptyToNull(form.get('paintHex')),
    accentOnly: form.get('accentOnly') !== 'false',
    region,
    wallHex: emptyToNull(form.get('wallHex')),
  });
}

function emptyToNull(value: FormDataEntryValue | null): string | null {
  if (typeof value !== 'string' || value.length === 0 || value === 'null') return null;
  return value;
}

async function editWithHostedModel(file: File, prompt: string): Promise<Buffer> {
  const body = new FormData();
  body.append('model', HOSTED_MODEL);
  body.append('prompt', prompt);
  body.append('size', '1536x1024');
  body.append('image', file, file.name || 'room.jpg');

  const response = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body,
  });

  const payload = (await response.json().catch(() => null)) as
    | { data?: { b64_json?: string }[]; error?: { message?: string } }
    | null;

  if (!response.ok) {
    throw new Error(payload?.error?.message || 'The hosted model declined this photo.');
  }

  const encoded = payload?.data?.[0]?.b64_json;
  if (!encoded) throw new Error('The hosted model returned an empty photo.');
  return Buffer.from(encoded, 'base64');
}

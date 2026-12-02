'use client';

import { useEffect, useRef, useState } from 'react';
import BeforeAfter from '@/components/staging/BeforeAfter';
import {
  DEFAULT_PAINT_REGION,
  PAINTS,
  ROOM_LABELS,
  SAMPLE_ROOMS,
  STYLES,
} from '@/lib/staging/catalog';
import {
  canvasToBlob,
  loadHtmlImage,
  readRoom,
  renderStaging,
  withDisclosure,
  type RoomReading,
} from '@/lib/staging/render';
import type { Operation, PaintRegion, RoomType, StagePlan, StyleId } from '@/lib/staging/types';

type PhotoRecord = {
  id: string;
  name: string;
  roomType: RoomType;
  src: string;
  isSample: boolean;
  paintRegion: PaintRegion;
};

type Variation = {
  id: string;
  url: string;
  operation: Operation;
  label: string;
  detail: string;
  ceilingShift: number;
};

const STEPS = [
  { id: 'read', label: 'Read the photo' },
  { id: 'lock', label: 'Keep the windows, doors, and shell' },
  { id: 'place', label: 'Place furniture, art, and paint' },
  { id: 'check', label: 'Check the ceiling still matches' },
] as const;

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const ACCEPT = 'image/jpeg,image/png,image/webp,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.heic,.heif';

const SAMPLES: PhotoRecord[] = SAMPLE_ROOMS.map((room) => ({
  ...room,
  isSample: true,
}));

export default function StagingStudio() {
  const [photos, setPhotos] = useState<PhotoRecord[]>(SAMPLES);
  const [activeId, setActiveId] = useState(SAMPLES[0].id);
  const [style, setStyle] = useState<StyleId>('scandinavian');
  const [paintHex, setPaintHex] = useState<string | null>(null);
  const [accentOnly, setAccentOnly] = useState(true);
  const [disclose, setDisclose] = useState(true);
  const [histories, setHistories] = useState<Record<string, Variation[]>>({});
  const [selected, setSelected] = useState<Record<string, string | null>>({});
  const [reading, setReading] = useState<RoomReading | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(-1);
  const [dragging, setDragging] = useState(false);
  const [provider, setProvider] = useState<'on-device' | 'hosted'>('on-device');
  const fileRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const urlsRef = useRef<string[]>([]);

  const photo = photos.find((item) => item.id === activeId) ?? photos[0];
  const history = histories[photo.id] ?? [];
  const current = history.find((item) => item.id === selected[photo.id]) ?? null;
  const regionKey = `${photo.paintRegion.x0}:${photo.paintRegion.y0}:${photo.paintRegion.x1}:${photo.paintRegion.y1}`;

  useEffect(() => {
    let cancel = false;
    fetch('/api/stage')
      .then((response) => response.json())
      .then((payload: { provider?: string }) => {
        if (!cancel && payload.provider === 'hosted') setProvider('hosted');
      })
      .catch(() => undefined);
    return () => {
      cancel = true;
    };
  }, []);

  useEffect(() => {
    let cancel = false;
    loadHtmlImage(photo.src)
      .then((image) => {
        if (cancel) return;
        setReading(readRoom(image, image.naturalWidth, image.naturalHeight, photo.paintRegion));
      })
      .catch(() => {
        if (!cancel) setReading(null);
      });
    return () => {
      cancel = true;
    };
  }, [photo.src, regionKey, photo.paintRegion]);

  useEffect(() => {
    const owned = urlsRef.current;
    return () => {
      owned.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  async function run(operation: Operation) {
    if (busyRef.current) return;
    if (operation === 'paint' && !paintHex) {
      setError('Choose a paint color first.');
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setStep(0);

    try {
      const image = await loadHtmlImage(photo.src);
      const roomReading = readRoom(
        image,
        image.naturalWidth,
        image.naturalHeight,
        photo.paintRegion
      );
      setReading(roomReading);
      setStep(1);

      const input = {
        roomType: photo.roomType,
        style: operation === 'stage' ? style : null,
        operation,
        paintHex: operation === 'declutter' ? null : paintHex,
        accentOnly,
        region: photo.paintRegion,
        wallHex: roomReading.wallHex,
      };

      let blob: Blob;
      let plan: StagePlan | null = null;

      if (provider === 'hosted' && operation !== 'declutter') {
        const source = await fetch(photo.src);
        const sourceBlob = await source.blob();
        const form = new FormData();
        form.append('image', sourceBlob, 'room.jpg');
        form.append('roomType', input.roomType);
        form.append('style', input.style ?? '');
        form.append('operation', input.operation);
        form.append('paintHex', input.paintHex ?? '');
        form.append('accentOnly', String(input.accentOnly));
        form.append('region', JSON.stringify(input.region));
        form.append('wallHex', input.wallHex);
        const response = await fetch('/api/stage', { method: 'POST', body: form });
        const contentType = response.headers.get('content-type') ?? '';
        if (contentType.includes('image')) {
          blob = await response.blob();
        } else {
          const payload = await response.json();
          if (!response.ok) throw new Error(payload.error || 'Could not stage that photo.');
          plan = payload as StagePlan;
          setStep(2);
          const rendered = await renderStaging(image, plan);
          await remember(photo, operation, await canvasToBlob(rendered.canvas), plan, rendered.ceilingShift);
          return;
        }
      } else {
        setStep(2);
        const response = await fetch('/api/stage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || 'Could not stage that photo.');
        plan = payload as StagePlan;
        const rendered = await renderStaging(image, plan);
        blob = await canvasToBlob(rendered.canvas);
        await remember(photo, operation, blob, plan, rendered.ceilingShift);
        return;
      }

      setStep(2);
      await remember(photo, operation, blob, null, 0);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not stage that photo.');
      setStep(-1);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function remember(
    target: PhotoRecord,
    operation: Operation,
    blob: Blob,
    plan: StagePlan | null,
    ceilingShift: number
  ) {
    const url = URL.createObjectURL(blob);
    urlsRef.current.push(url);
    const styleName = STYLES.find((item) => item.id === style)?.name ?? 'Staged';
    const variation: Variation = {
      id: crypto.randomUUID(),
      url,
      operation,
      ceilingShift,
      label:
        operation === 'paint'
          ? plan?.paint?.name ?? 'Paint'
          : operation === 'declutter'
            ? 'Cleared'
            : styleName,
      detail:
        operation === 'declutter'
          ? 'Studio furnishings removed'
          : operation === 'paint'
            ? `${plan?.paint?.name ?? 'Paint'} on the ${accentOnly ? 'accent wall' : 'matching walls'}`
            : [
                plan?.pieces.join(', ') || 'Furnished by the hosted model',
                plan?.paint ? plan.paint.name : null,
              ]
                .filter(Boolean)
                .join(' · '),
    };

    setHistories((prev) => {
      const next = [variation, ...(prev[target.id] ?? [])].slice(0, 8);
      const removed = [variation, ...(prev[target.id] ?? [])].slice(8);
      removed.forEach((item) => URL.revokeObjectURL(item.url));
      return { ...prev, [target.id]: next };
    });
    setSelected((prev) => ({ ...prev, [target.id]: variation.id }));
    setStep(STEPS.length);
  }

  function addFiles(files: FileList | File[] | null) {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') && !/\.(heic|heif|jpe?g|png|webp)$/i.test(file.name)) {
      setError('Use a JPEG, PNG, or WebP photo.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError('Choose a photo under 12 MB.');
      return;
    }

    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      urlsRef.current.push(url);
      const record: PhotoRecord = {
        id: crypto.randomUUID(),
        name: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        roomType: 'living',
        src: url,
        isSample: false,
        paintRegion: DEFAULT_PAINT_REGION,
      };
      setPhotos((prev) => [...prev, record].slice(0, 9));
      setActiveId(record.id);
      setStep(-1);
      setError(null);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setError('This browser could not read that file. Export a JPEG and try again.');
    };
    image.src = url;
  }

  async function download() {
    const source = current?.url ?? photo.src;
    const filename = current
      ? `staged-${photo.roomType}-${current.label.toLowerCase().replace(/\s+/g, '-')}.jpg`
      : `${photo.roomType}-original.jpg`;
    const blob = disclose && current ? await withDisclosure(source) : await (await fetch(source)).blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  const afterAlt = current
    ? `${photo.name} staged, ${current.label}`
    : `${photo.name}, unfurnished`;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
          {photos.map((item) => {
            const pressed = item.id === photo.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => {
                  setActiveId(item.id);
                  setStep(-1);
                  setError(null);
                }}
                className={`shrink-0 overflow-hidden rounded-xl border text-left transition-colors ${
                  pressed
                    ? 'border-terracotta ring-2 ring-terracotta/30'
                    : 'border-paper-border hover:border-ink-muted'
                }`}
              >
                <img src={item.src} alt="" className="h-16 w-24 object-cover" />
                <span className="block max-w-24 truncate px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-ink-secondary">
                  {item.name}
                </span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-[92px] w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-paper-border bg-paper-card px-2 text-center font-mono text-[10px] uppercase tracking-wider text-ink-secondary hover:border-terracotta hover:text-terracotta"
          >
            Upload photo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPT}
            aria-label="Upload a room photo"
            className="sr-only"
            onChange={(event) => {
              addFiles(event.target.files);
              event.target.value = '';
            }}
          />
        </div>

        <div
          className={`relative ${dragging ? 'rounded-2xl ring-2 ring-terracotta' : ''}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            addFiles(event.dataTransfer.files);
          }}
        >
          <div aria-busy={busy}>
            <BeforeAfter
              key={current?.url ?? photo.id}
              before={photo.src}
              after={current?.url ?? null}
              beforeAlt={`${photo.name}, unfurnished`}
              afterAlt={afterAlt}
              showBadge={disclose && Boolean(current)}
            />
          </div>
          {busy ? (
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-paper/70">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink">Staging the room</p>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-secondary">
          <span>
            {ROOM_LABELS[photo.roomType]}
            {reading ? ` · ${reading.light} light` : ''}
          </span>
          {reading ? (
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-block h-3.5 w-3.5 rounded-full border border-paper-border"
                style={{ backgroundColor: reading.wallHex }}
              />
              Wall {reading.wallHex}
            </span>
          ) : null}
          {current ? (
            <span className={current.ceilingShift < 8 ? 'text-forest' : 'text-terracotta'}>
              {current.ceilingShift < 8
                ? 'Ceiling held'
                : 'Ceiling shifted — try the accent wall'}
            </span>
          ) : (
            <span>Drag a photo here, or stage this sample.</span>
          )}
        </div>

        {error ? (
          <p role="alert" className="mt-3 text-sm text-terracotta">
            {error}
          </p>
        ) : null}

        <ol className="mt-5 grid gap-2 sm:grid-cols-4">
          {STEPS.map((item, index) => {
            const state = step < 0 ? 'wait' : index < step ? 'done' : index === step ? 'run' : 'wait';
            return (
              <li
                key={item.id}
                className={`rounded-xl border px-3 py-2 font-mono text-[11px] leading-snug ${
                  state === 'done'
                    ? 'border-forest-border bg-forest-soft text-forest'
                    : state === 'run'
                      ? 'border-terracotta-border bg-terracotta-soft text-terracotta'
                      : 'border-paper-border bg-paper-card text-ink-muted'
                }`}
              >
                <span className="mr-1.5">{String(index + 1).padStart(2, '0')}</span>
                {item.label}
              </li>
            );
          })}
        </ol>

        {history.length > 0 ? (
          <div className="mt-5">
            <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              Variations
            </p>
            <div className="flex gap-2 overflow-x-auto">
              <button
                type="button"
                aria-pressed={!current}
                onClick={() => setSelected((prev) => ({ ...prev, [photo.id]: null }))}
                className={`shrink-0 rounded-xl border px-3 py-2 text-left text-xs ${
                  !current ? 'border-ink bg-ink text-paper-card' : 'border-paper-border bg-paper-card text-ink-secondary'
                }`}
              >
                Original
              </button>
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={current?.id === item.id}
                  onClick={() => setSelected((prev) => ({ ...prev, [photo.id]: item.id }))}
                  className={`w-28 shrink-0 overflow-hidden rounded-xl border text-left ${
                    current?.id === item.id ? 'border-terracotta' : 'border-paper-border'
                  }`}
                >
                  <img src={item.url} alt="" className="h-16 w-full object-cover" />
                  <span className="block truncate px-2 py-1 text-xs text-ink">{item.label}</span>
                </button>
              ))}
            </div>
            {current ? <p className="mt-2 text-sm text-ink-secondary">{current.detail}</p> : null}
          </div>
        ) : null}
      </div>

      <aside className="rounded-2xl border border-paper-border bg-paper-card p-5 shadow-editorial lg:sticky lg:top-24">
        {!photo.isSample ? (
          <label className="mb-4 block">
            <span className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              Room
            </span>
            <select
              value={photo.roomType}
              onChange={(event) => {
                const roomType = event.target.value as RoomType;
                setPhotos((prev) =>
                  prev.map((item) => (item.id === photo.id ? { ...item, roomType } : item))
                );
              }}
              className="w-full rounded-xl border border-paper-border bg-paper px-3 py-2 text-sm text-ink"
            >
              {(Object.keys(ROOM_LABELS) as RoomType[]).map((roomType) => (
                <option key={roomType} value={roomType}>
                  {ROOM_LABELS[roomType]}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        <fieldset>
          <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Style
          </legend>
          <div className="grid grid-cols-2 gap-2">
            {STYLES.map((item) => {
              const pressed = style === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => setStyle(item.id)}
                  className={`rounded-xl border px-2.5 py-2 text-left ${
                    pressed
                      ? 'border-terracotta bg-terracotta-soft text-terracotta'
                      : 'border-paper-border text-ink hover:border-ink-muted'
                  }`}
                >
                  <span className="block text-sm font-medium">{item.name}</span>
                  <span className={`mt-0.5 block text-[11px] leading-snug ${pressed ? 'text-terracotta/80' : 'text-ink-muted'}`}>
                    {item.note}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Paint
          </legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={paintHex === null}
              aria-label="No paint"
              onClick={() => setPaintHex(null)}
              className={`h-8 rounded-full border px-3 text-xs ${
                paintHex === null ? 'border-ink bg-ink text-paper-card' : 'border-paper-border text-ink-secondary'
              }`}
            >
              None
            </button>
            {PAINTS.map((paint) => {
              const pressed = paintHex === paint.hex;
              return (
                <button
                  key={paint.id}
                  type="button"
                  aria-pressed={pressed}
                  aria-label={paint.name}
                  title={paint.name}
                  onClick={() => setPaintHex(paint.hex)}
                  className={`h-8 w-8 rounded-full border ${
                    pressed ? 'ring-2 ring-offset-2 ring-terracotta ring-offset-paper-card' : 'border-paper-border'
                  }`}
                  style={{ backgroundColor: paint.hex }}
                />
              );
            })}
          </div>
          <label className="mt-3 flex items-start gap-2 text-sm text-ink-secondary">
            <input
              type="checkbox"
              className="mt-1"
              checked={accentOnly}
              disabled={!paintHex}
              onChange={(event) => setAccentOnly(event.target.checked)}
            />
            <span>Accent wall only. Matching every wall can tint white doors and trim.</span>
          </label>
        </fieldset>

        <label className="mt-4 flex items-start gap-2 text-sm text-ink-secondary">
          <input
            type="checkbox"
            className="mt-1"
            checked={disclose}
            onChange={(event) => setDisclose(event.target.checked)}
          />
          <span>Mark the export “Virtually staged” for the listing.</span>
        </label>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => run('stage')}
            className="rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-paper-card hover:bg-terracotta disabled:opacity-50"
          >
            Stage this room
          </button>
          <button
            type="button"
            disabled={busy || !paintHex}
            onClick={() => run('paint')}
            className="rounded-full border border-paper-border bg-paper-subtle px-4 py-2.5 text-sm font-medium text-ink hover:border-ink-muted disabled:opacity-50"
          >
            Paint the original
          </button>
          <button
            type="button"
            disabled={busy || !current || current.operation === 'declutter'}
            onClick={() => run('declutter')}
            className="rounded-full border border-paper-border px-4 py-2.5 text-sm font-medium text-ink-secondary hover:border-ink-muted hover:text-ink disabled:opacity-50"
          >
            Clear furnishings
          </button>
          <button
            type="button"
            onClick={() => download().catch(() => setError('Could not export the photo.'))}
            className="rounded-full px-4 py-2 text-sm font-medium text-terracotta hover:text-terracotta-hover"
          >
            Download JPEG
          </button>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-ink-muted">
          {provider === 'hosted'
            ? 'Staging is sent to the hosted image model. If it fails, the studio dresses the photo locally and leaves the room shell untouched.'
            : 'Furniture, art, and paint are layered on the photograph, so the windows, doors, and shell stay as shot. Set OPENAI_API_KEY to hand the same request to a hosted image model.'}
        </p>
      </aside>
    </div>
  );
}

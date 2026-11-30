import { NextResponse } from 'next/server';
import { getWritingData } from '@/lib/writing';

export const revalidate = 900;

export async function GET() {
  const resolved = await getWritingData();
  return NextResponse.json({
    ...resolved.data,
    syncMode: resolved.syncMode,
  });
}

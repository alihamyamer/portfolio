import { NextResponse } from 'next/server';
import { getValidStravaToken } from '@/lib/strava-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const stravaToken = await getValidStravaToken();

  return NextResponse.json({
    strava: { connected: !!stravaToken },
    garmin: { connected: false },
  });
}

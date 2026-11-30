const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token';

let cachedAuth: {
  accessToken: string;
  expiresAt: number;
  refreshToken: string;
  sourceEnvToken: string;
} | null = null;

let inflightRefresh: Promise<string | null> | null = null;

export async function getValidStravaToken(): Promise<string | null> {
  const envRefreshToken = process.env.STRAVA_REFRESH_TOKEN?.trim();
  const clientId = process.env.STRAVA_CLIENT_ID?.trim();
  const clientSecret = process.env.STRAVA_CLIENT_SECRET?.trim();

  if (!envRefreshToken || !clientId || !clientSecret) return null;

  const now = Math.floor(Date.now() / 1000);

  if (
    cachedAuth &&
    cachedAuth.sourceEnvToken === envRefreshToken &&
    cachedAuth.expiresAt > now + 300
  ) {
    return cachedAuth.accessToken;
  }

  if (inflightRefresh) {
    return inflightRefresh;
  }

  const refreshTokenToUse =
    cachedAuth && cachedAuth.sourceEnvToken === envRefreshToken
      ? cachedAuth.refreshToken
      : envRefreshToken;

  inflightRefresh = (async () => {
    try {
      const tokenResponse = await fetch(STRAVA_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refreshTokenToUse,
          grant_type: 'refresh_token',
        }),
      });

      if (!tokenResponse.ok) {
        const errBody = await tokenResponse.text().catch(() => '');
        console.error(
          `Strava token refresh failed (${tokenResponse.status}): ${errBody.slice(0, 200)}`
        );
        return null;
      }

      const data = await tokenResponse.json();
      const { access_token, expires_at, refresh_token: nextRefreshToken } = data;

      if (!access_token) return null;

      cachedAuth = {
        accessToken: access_token,
        expiresAt: expires_at,
        refreshToken: nextRefreshToken || refreshTokenToUse,
        sourceEnvToken: envRefreshToken,
      };

      return access_token;
    } catch (err) {
      console.error('Strava token refresh request error:', err);
      return null;
    } finally {
      inflightRefresh = null;
    }
  })();

  return inflightRefresh;
}

import * as AuthSession from 'expo-auth-session';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

const TOKEN_STORAGE_KEY = 'edumate_google_oauth_tokens';
const EXPIRY_BUFFER_MS = 60_000;

export const GOOGLE_DISCOVERY: AuthSession.DiscoveryDocument = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/userinfo.email',
];

export interface StoredGoogleTokens {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number;
  email: string | null;
}

export type GoogleSignInResult =
  | { status: 'success'; email: string | null }
  | { status: 'cancelled' };

export function getGoogleClientId(): string {
  if (Platform.OS === 'android' && process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID) {
    return process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID.trim();
  }
  if (Platform.OS === 'ios' && process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID) {
    return process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID.trim();
  }
  return (process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ?? '').trim();
}

export function isGoogleOAuthConfigured(): boolean {
  return getGoogleClientId().length > 0;
}

export function getGoogleRedirectUri(clientId: string): string {
  const suffix = '.apps.googleusercontent.com';
  if (
    (Platform.OS === 'android' || Platform.OS === 'ios') &&
    clientId.toLowerCase().endsWith(suffix)
  ) {
    const prefix = clientId.slice(0, -suffix.length);
    return `com.googleusercontent.apps.${prefix}:/oauthredirect`;
  }
  return AuthSession.makeRedirectUri({
    scheme: 'edumate',
    path: 'oauth',
  });
}

async function readTokens(): Promise<StoredGoogleTokens | null> {
  const raw = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'accessToken' in parsed &&
      typeof (parsed as StoredGoogleTokens).accessToken === 'string'
    ) {
      return parsed as StoredGoogleTokens;
    }
    return null;
  } catch {
    return null;
  }
}

async function saveTokens(tokens: StoredGoogleTokens): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

async function fetchGoogleUserEmail(accessToken: string): Promise<string | null> {
  try {
    const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { email?: unknown };
    return typeof data.email === 'string' ? data.email : null;
  } catch {
    return null;
  }
}

/** Launches Google OAuth 2.0 PKCE sign-in and stores tokens securely. */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  const clientId = getGoogleClientId();
  if (!clientId) {
    throw new Error('Google OAuth Client ID is not configured (set EXPO_PUBLIC_GOOGLE_CLIENT_ID).');
  }

  const redirectUri = getGoogleRedirectUri(clientId);

  const request = new AuthSession.AuthRequest({
    clientId,
    scopes: GOOGLE_SCOPES,
    redirectUri,
    usePKCE: true,
    prompt: AuthSession.Prompt.SelectAccount,
    extraParams: {
      access_type: 'offline',
    },
  });

  const result = await request.promptAsync(GOOGLE_DISCOVERY);

  if (result.type === 'cancel' || result.type === 'dismiss') {
    return { status: 'cancelled' };
  }
  if (result.type !== 'success' || !result.params.code) {
    const errMsg =
      result.type === 'error'
        ? result.error?.message || result.params.error_description || 'Google sign-in failed.'
        : 'Google sign-in did not complete.';
    throw new Error(errMsg);
  }

  const tokenResponse = await AuthSession.exchangeCodeAsync(
    {
      clientId,
      code: result.params.code,
      redirectUri,
      extraParams: {
        code_verifier: request.codeVerifier ?? '',
      },
    },
    GOOGLE_DISCOVERY
  );

  const expiresInSec = tokenResponse.expiresIn ?? 3600;
  const email = await fetchGoogleUserEmail(tokenResponse.accessToken);

  await saveTokens({
    accessToken: tokenResponse.accessToken,
    refreshToken: tokenResponse.refreshToken ?? null,
    expiresAt: Date.now() + expiresInSec * 1000,
    email,
  });

  return { status: 'success', email };
}

/** Returns a valid Google OAuth access token, refreshing if expired, or null if unavailable. */
export async function getValidGoogleAccessToken(): Promise<string | null> {
  const stored = await readTokens();
  if (!stored) return null;

  if (stored.expiresAt > Date.now() + EXPIRY_BUFFER_MS) {
    return stored.accessToken;
  }

  const clientId = getGoogleClientId();
  if (!stored.refreshToken || !clientId) {
    return null;
  }

  try {
    const refreshed = await AuthSession.refreshAsync(
      {
        clientId,
        refreshToken: stored.refreshToken,
      },
      GOOGLE_DISCOVERY
    );

    const expiresInSec = refreshed.expiresIn ?? 3600;
    await saveTokens({
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken ?? stored.refreshToken,
      expiresAt: Date.now() + expiresInSec * 1000,
      email: stored.email,
    });
    return refreshed.accessToken;
  } catch {
    return null;
  }
}

/** Revokes stored token (best-effort) and clears local SecureStore credentials. */
export async function disconnectGoogleAccount(): Promise<void> {
  const stored = await readTokens();
  if (stored) {
    const tokenToRevoke = stored.refreshToken ?? stored.accessToken;
    try {
      await AuthSession.revokeAsync({ token: tokenToRevoke }, GOOGLE_DISCOVERY);
    } catch {
      // Ignore network/revocation errors so local disconnect always succeeds offline
    }
  }
  await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
}

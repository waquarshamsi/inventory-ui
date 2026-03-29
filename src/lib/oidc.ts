"use client";

type OidcDiscovery = {
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint?: string;
};

type OidcTokens = {
  accessToken: string;
  idToken?: string;
  refreshToken?: string;
  expiresAt: number;
};

const STORAGE_KEYS = {
  tokens: "oidc_tokens",
  verifier: "oidc_code_verifier",
  state: "oidc_state",
  redirect: "oidc_post_login_redirect",
};

function getEnv(name: string): string | null {
  return typeof window === "undefined" ? null : (process.env[name] ?? null);
}

export function getOidcConfig() {
  const discoveryUrl = getEnv("NEXT_PUBLIC_OIDC_DISCOVERY_URL");
  const clientId = getEnv("NEXT_PUBLIC_OIDC_CLIENT_ID");
  const redirectUri = getEnv("NEXT_PUBLIC_OIDC_REDIRECT_URI");
  const postLogoutRedirectUri = getEnv("NEXT_PUBLIC_OIDC_POST_LOGOUT_REDIRECT_URI");
  const scope = getEnv("NEXT_PUBLIC_OIDC_SCOPE") ?? "openid profile email offline_access";

  return {
    discoveryUrl,
    clientId,
    redirectUri,
    postLogoutRedirectUri,
    scope,
  };
}

export async function fetchDiscovery(discoveryUrl: string): Promise<OidcDiscovery> {
  const response = await fetch(discoveryUrl);
  if (!response.ok) {
    throw new Error(`Failed to load OIDC discovery document (${response.status})`);
  }
  const data = (await response.json()) as OidcDiscovery;
  if (!data.authorization_endpoint || !data.token_endpoint) {
    throw new Error("OIDC discovery document is missing required endpoints.");
  }
  return data;
}

export function generateVerifier(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return base64UrlEncode(array);
}

export async function generateChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return base64UrlEncode(new Uint8Array(digest));
}

function base64UrlEncode(buffer: Uint8Array): string {
  let binary = "";
  buffer.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function storeVerifier(verifier: string, state: string, redirectPath: string) {
  sessionStorage.setItem(STORAGE_KEYS.verifier, verifier);
  sessionStorage.setItem(STORAGE_KEYS.state, state);
  sessionStorage.setItem(STORAGE_KEYS.redirect, redirectPath);
}

export function readVerifier() {
  const verifier = sessionStorage.getItem(STORAGE_KEYS.verifier);
  const state = sessionStorage.getItem(STORAGE_KEYS.state);
  return { verifier, state };
}

export function clearVerifier() {
  sessionStorage.removeItem(STORAGE_KEYS.verifier);
  sessionStorage.removeItem(STORAGE_KEYS.state);
}

export function readPostLoginRedirect(): string | null {
  return sessionStorage.getItem(STORAGE_KEYS.redirect);
}

export function clearPostLoginRedirect() {
  sessionStorage.removeItem(STORAGE_KEYS.redirect);
}

export function storeTokens(tokens: OidcTokens) {
  sessionStorage.setItem(STORAGE_KEYS.tokens, JSON.stringify(tokens));
}

export function readTokens(): OidcTokens | null {
  const raw = sessionStorage.getItem(STORAGE_KEYS.tokens);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as OidcTokens;
  } catch {
    return null;
  }
}

export function clearTokens() {
  sessionStorage.removeItem(STORAGE_KEYS.tokens);
}

export function isExpired(tokens: OidcTokens, skewSeconds = 30): boolean {
  return tokens.expiresAt <= Math.floor(Date.now() / 1000) + skewSeconds;
}

export async function exchangeCode(
  tokenEndpoint: string,
  clientId: string,
  code: string,
  redirectUri: string,
  verifier: string,
): Promise<OidcTokens> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: clientId,
    redirect_uri: redirectUri,
    code_verifier: verifier,
  });

  const response = await fetch(tokenEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Token exchange failed");
  }

  const payload = (await response.json()) as {
    access_token: string;
    id_token?: string;
    refresh_token?: string;
    expires_in: number;
  };

  return {
    accessToken: payload.access_token,
    idToken: payload.id_token,
    refreshToken: payload.refresh_token,
    expiresAt: Math.floor(Date.now() / 1000) + (payload.expires_in ?? 0),
  };
}

export async function refreshTokens(
  tokenEndpoint: string,
  clientId: string,
  refreshToken: string,
): Promise<OidcTokens> {
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: clientId,
  });

  const response = await fetch(tokenEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || "Token refresh failed");
  }

  const payload = (await response.json()) as {
    access_token: string;
    id_token?: string;
    refresh_token?: string;
    expires_in: number;
  };

  return {
    accessToken: payload.access_token,
    idToken: payload.id_token,
    refreshToken: payload.refresh_token ?? refreshToken,
    expiresAt: Math.floor(Date.now() / 1000) + (payload.expires_in ?? 0),
  };
}

export function parseJwt(token?: string) {
  if (!token) {
    return null;
  }
  const [, payload] = token.split(".");
  if (!payload) {
    return null;
  }
  try {
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

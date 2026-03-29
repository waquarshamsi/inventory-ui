"use client";

import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  clearTokens,
  clearVerifier,
  fetchDiscovery,
  generateChallenge,
  generateVerifier,
  getOidcConfig,
  isExpired,
  parseJwt,
  readTokens,
  refreshTokens,
  storeTokens,
  storeVerifier,
} from "@/lib/oidc";

type AuthUser = {
  id: string;
  username: string;
  email?: string;
};

type AuthContextValue = {
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
  refreshToken: () => Promise<void>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  register: () => Promise<void>;
  user: AuthUser | null;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [discovery, setDiscovery] = useState<{ authorization_endpoint: string; token_endpoint: string; end_session_endpoint?: string } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const { discoveryUrl, clientId, redirectUri } = getOidcConfig();
    if (!discoveryUrl || !clientId || !redirectUri) {
      console.error(
        "Missing OIDC environment variables. Expected NEXT_PUBLIC_OIDC_DISCOVERY_URL, NEXT_PUBLIC_OIDC_CLIENT_ID, and NEXT_PUBLIC_OIDC_REDIRECT_URI.",
      );
      setIsLoading(false);
      return;
    }

    fetchDiscovery(discoveryUrl)
      .then((data) => setDiscovery(data))
      .catch((error) => {
        console.error("OIDC discovery failed", error);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const refreshToken = useCallback(async () => {
    const { clientId } = getOidcConfig();
    if (!discovery || !clientId) {
      return;
    }
    try {
      const current = readTokens();
      if (!current?.refreshToken) {
        return;
      }
      const next = await refreshTokens(discovery.token_endpoint, clientId, current.refreshToken);
      storeTokens(next);
      setToken(next.accessToken);
      setUser(extractUser(next));
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Token refresh failed", error);
    }
  }, [discovery]);

  const beginAuth = useCallback(async (screenHint?: string) => {
    const { clientId, redirectUri, scope } = getOidcConfig();
    if (!discovery || !clientId || !redirectUri) {
      return;
    }
    const verifier = generateVerifier();
    const challenge = await generateChallenge(verifier);
    const state = generateVerifier();
    const redirectPath = window.location.pathname + window.location.search;

    storeVerifier(verifier, state, redirectPath);

    const authorizeUrl = new URL(discovery.authorization_endpoint);
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("redirect_uri", redirectUri);
    authorizeUrl.searchParams.set("scope", scope ?? "openid profile email");
    authorizeUrl.searchParams.set("code_challenge", challenge);
    authorizeUrl.searchParams.set("code_challenge_method", "S256");
    authorizeUrl.searchParams.set("state", state);
    if (screenHint) {
      authorizeUrl.searchParams.set("screen_hint", screenHint);
    }

    window.location.assign(authorizeUrl.toString());
  }, [discovery]);

  const login = useCallback(async () => {
    await beginAuth();
  }, [beginAuth]);

  const logout = useCallback(async () => {
    const { postLogoutRedirectUri } = getOidcConfig();
    const target = postLogoutRedirectUri ?? window.location.origin;
    const stored = readTokens();
    clearTokens();
    clearVerifier();
    setIsAuthenticated(false);
    setToken(null);
    setUser(null);
    if (discovery?.end_session_endpoint) {
      const url = new URL(discovery.end_session_endpoint);
      if (stored?.idToken) {
        url.searchParams.set("id_token_hint", stored.idToken);
      }
      url.searchParams.set("post_logout_redirect_uri", target);
      window.location.assign(url.toString());
    } else {
      window.location.assign(target);
    }
  }, [discovery, token]);

  const register = useCallback(async () => {
    await beginAuth("signup");
  }, [beginAuth]);

  useEffect(() => {
    if (!discovery) {
      return;
    }
    const tokens = readTokens();
    if (tokens && !isExpired(tokens)) {
      setToken(tokens.accessToken);
      setUser(extractUser(tokens));
      setIsAuthenticated(true);
      return;
    }
    if (tokens?.refreshToken) {
      void refreshToken();
      return;
    }
    if (tokens) {
      clearTokens();
    }
    setIsAuthenticated(false);
    setToken(null);
    setUser(null);
  }, [discovery, refreshToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated,
      isLoading,
      token,
      refreshToken,
      login,
      logout,
      register,
      user,
    }),
    [
      isAuthenticated,
      isLoading,
      token,
      refreshToken,
      login,
      logout,
      register,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
}

function extractUser(tokens: { accessToken: string; idToken?: string }): AuthUser | null {
  const payload = parseJwt(tokens.idToken ?? tokens.accessToken);
  if (!payload) {
    return null;
  }
  return {
    id: (payload.sub as string) ?? "",
    username: ((payload.preferred_username as string) ??
      (payload.name as string) ??
      (payload.email as string) ??
      "").toString(),
    email: payload.email as string | undefined,
  };
}

export type { AuthContextValue, AuthUser };

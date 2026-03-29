"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import {
  clearPostLoginRedirect,
  clearTokens,
  clearVerifier,
  exchangeCode,
  fetchDiscovery,
  getOidcConfig,
  readPostLoginRedirect,
  readVerifier,
  storeTokens,
} from "@/lib/oidc";

export default function AuthCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const err = searchParams.get("error");

    if (err) {
      setError(err);
      return;
    }

    if (!code || !state) {
      setError("Missing authorization code.");
      return;
    }

    const { discoveryUrl, clientId, redirectUri } = getOidcConfig();
    if (!discoveryUrl || !clientId || !redirectUri) {
      setError("Missing OIDC configuration.");
      return;
    }

    const { verifier, state: storedState } = readVerifier();
    if (!verifier || !storedState || storedState !== state) {
      setError("Invalid login state. Please try signing in again.");
      return;
    }

    fetchDiscovery(discoveryUrl)
      .then((discovery) =>
        exchangeCode(discovery.token_endpoint, clientId, code, redirectUri, verifier),
      )
      .then((tokens) => {
        storeTokens(tokens);
        clearVerifier();
        const redirectPath = readPostLoginRedirect() ?? "/inventory";
        clearPostLoginRedirect();
        router.replace(redirectPath);
      })
      .catch((exchangeError) => {
        clearTokens();
        clearVerifier();
        setError(
          exchangeError instanceof Error
            ? exchangeError.message
            : "Login failed. Please try again.",
        );
      });
  }, [router, searchParams]);

  if (error) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-center">
        <div className="space-y-3">
          <h1 className="text-2xl font-semibold">Sign-in failed</h1>
          <p className="text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Completing sign-in...</p>
      </div>
    </div>
  );
}

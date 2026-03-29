"use client";

import { Bell, KeyRound, LogOut, Shield, UserRound } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";

export function SettingsClient() {
  const { user, logout } = useAuth();

  const accountConsoleUrl = useMemo(() => {
    const explicitUrl = process.env.NEXT_PUBLIC_OIDC_ACCOUNT_URL;
    if (explicitUrl) {
      return explicitUrl;
    }

    const issuerUrl = process.env.NEXT_PUBLIC_OIDC_ISSUER;
    if (!issuerUrl) {
      return null;
    }

    return `${issuerUrl.replace(/\/$/, "")}/account`;
  }, []);

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6">
      <div className="grid gap-2">
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your signed-in account and Casdoor security settings.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRound className="h-5 w-5" />
              Account
            </CardTitle>
            <CardDescription>Your current authenticated profile.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Username</p>
              <p className="font-medium">{user?.username ?? "Unavailable"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium">{user?.email ?? "Not shared by Casdoor"}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security
            </CardTitle>
            <CardDescription>
              Password, MFA, and account recovery stay managed in Casdoor.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {accountConsoleUrl ? (
              <Button asChild variant="secondary">
                <a href={accountConsoleUrl}>Open Casdoor account console</a>
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">
                Add `NEXT_PUBLIC_OIDC_ACCOUNT_URL` if you want a direct link to the Casdoor account console here.
              </p>
            )}
            <div className="rounded-lg border p-4 text-sm text-muted-foreground">
              Use the account console to update your password, enable MFA, and review connected sessions.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>
              Notification preferences are still app-managed and can be wired next.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              The inventory dashboard and shared access flow are connected now; notification delivery channels are the main remaining product feature in settings.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" />
              Session
            </CardTitle>
            <CardDescription>End your current session from this device.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={() => void logout()}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

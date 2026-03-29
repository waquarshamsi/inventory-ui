"use client";

import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Box, LogIn } from "lucide-react";

export function LoginForm() {
  const { login, isLoading } = useAuth();

  const handleLogin = async () => {
    await login();
  };

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto mb-4">
          <Box className="h-10 w-10 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
        <CardDescription>Sign in with your Casdoor account to manage your inventory.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Button
          className="w-full"
          size="lg"
          onClick={handleLogin}
          disabled={isLoading}
        >
          <LogIn className="mr-2 h-4 w-4" />
          Continue with Casdoor
        </Button>
        <div className="text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

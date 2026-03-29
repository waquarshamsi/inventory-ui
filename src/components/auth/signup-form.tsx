"use client";

import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Box, UserPlus } from "lucide-react";

export function SignupForm() {
  const { register, isLoading } = useAuth();

  const handleRegister = async () => {
    await register();
  };

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto mb-4">
          <Box className="h-10 w-10 text-primary" />
        </div>
        <CardTitle className="text-2xl font-bold">Create an Account</CardTitle>
        <CardDescription>Get started by creating your account in Casdoor.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Button
          className="w-full"
          size="lg"
          onClick={handleRegister}
          disabled={isLoading}
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Sign up with Casdoor
        </Button>
        <div className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

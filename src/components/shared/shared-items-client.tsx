"use client";

import Link from "next/link";
import { Loader2, Share2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { fetchSharedInventoryItems } from "@/lib/api";
import { mapApiItem } from "@/lib/inventory";
import type { InventoryItem } from "@/lib/types";
import { formatStatus } from "@/lib/utils";

export function SharedItemsClient() {
  const { token, isAuthenticated, isLoading: authLoading, login } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!token || !isAuthenticated) {
      return;
    }

    let isActive = true;

    async function loadItems() {
      setIsLoading(true);
      try {
        const data = await fetchSharedInventoryItems(token);
        if (isActive) {
          setItems(data.map(mapApiItem));
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Failed to load shared items.";
        if (isActive) {
          toast({
            variant: "destructive",
            title: "Unable to load shared items",
            description: message,
          });
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadItems();

    return () => {
      isActive = false;
    };
  }, [token, isAuthenticated, toast]);

  if (authLoading || isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading shared items...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !token) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Sign in required</h2>
          <p className="text-muted-foreground">
            Please sign in to see items that other people have shared with you.
          </p>
          <Button type="button" onClick={() => void login()}>
            Go to login
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Shared With Me</h1>
        <Card>
          <CardHeader>
            <CardTitle>No shared items yet</CardTitle>
            <CardDescription>
              When someone shares an inventory item with your account, it will show up here.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Shared With Me</h1>
        <p className="text-sm text-muted-foreground">
          Browse items other people have shared with your account.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                  <CardDescription>
                    {item.category}
                    {item.subCategory ? ` > ${item.subCategory}` : ""}
                  </CardDescription>
                </div>
                <Badge variant="outline">{formatStatus(item.status)}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <UserRound className="h-4 w-4" />
                  <span>Owner: {item.ownerInformation ?? item.userId ?? "Unknown"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Share2 className="h-4 w-4" />
                  <span>
                    Shared with {item.sharedWith?.length ?? 0}{" "}
                    {(item.sharedWith?.length ?? 0) === 1 ? "person" : "people"}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">₹{Number(item.price).toFixed(2)}</span>
                <Link href={`/inventory/${item.id}`}>
                  <Button variant="secondary">View item</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

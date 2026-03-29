"use client";

import { ItemForm } from "@/components/inventory/item-form";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  fetchInventoryItem,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { mapApiItem } from "@/lib/inventory";
import type { InventoryItem } from "@/lib/types";
import { Loader2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface EditItemPageProps {
  params: { id: string };
}

export default function EditItemPage({ params }: EditItemPageProps) {
  const { token, isAuthenticated, isLoading: authLoading, login, user } = useAuth();
  const { toast } = useToast();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  const loadItem = useCallback(async () => {
    if (!token) {
      return;
    }
    setHasLoaded(false);
    setIsLoading(true);
    try {
      const data = await fetchInventoryItem(token, params.id);
      setItem(mapApiItem(data));
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : "Failed to load item.";
      toast({
        variant: "destructive",
        title: "Unable to load item",
        description: message,
      });
    } finally {
      setHasLoaded(true);
      setIsLoading(false);
    }
  }, [token, params.id, toast]);

  useEffect(() => {
    if (token && isAuthenticated) {
      void loadItem();
    }
  }, [token, isAuthenticated, loadItem]);

  if (authLoading || isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated || !token) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Sign in required</h2>
          <p className="text-muted-foreground">
            Please sign in to edit this inventory item.
          </p>
          <Button type="button" onClick={() => void login()}>
            Go to login
          </Button>
        </div>
      </div>
    );
  }

  if (!hasLoaded) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (hasLoaded && !item) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-center">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold">Item not found</h2>
          <p className="text-muted-foreground">
            This item does not exist or you do not have permission to edit it.
          </p>
        </div>
      </div>
    );
  }

  if (item && user?.id !== item.userId) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-center">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold">Owner access only</h2>
          <p className="text-muted-foreground">
            This item was shared with you for viewing, but only the owner can edit it.
          </p>
        </div>
      </div>
    );
  }

  return <ItemForm initialData={item!} />;
}

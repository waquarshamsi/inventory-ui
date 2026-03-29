"use client";

import { type KeyboardEvent, type ReactNode, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { updateInventoryItem } from "@/lib/api";
import type { InventoryItem } from "@/lib/types";
import { Loader2, X } from "lucide-react";

interface ShareDialogProps {
  item: InventoryItem;
  children: ReactNode;
  onSharedWithUpdated?: (sharedWith: string[]) => void;
}

export function ShareDialog({ item, children, onSharedWithUpdated }: ShareDialogProps) {
  const [open, setOpen] = useState(false);
  const [emails, setEmails] = useState<string[]>(item.sharedWith || []);
  const [inputValue, setInputValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const { token } = useAuth();

  const normalizedEmails = useMemo(
    () =>
      emails
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean)
        .filter((email, index, values) => values.indexOf(email) === index),
    [emails],
  );

  const handleAddEmail = () => {
    const normalizedEmail = inputValue.trim().toLowerCase();
    if (normalizedEmail && !normalizedEmails.includes(normalizedEmail)) {
      // Basic email validation
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        setEmails([...normalizedEmails, normalizedEmail]);
        setInputValue("");
      } else {
        toast({
          variant: "destructive",
          title: "Invalid Email",
          description: "Please enter a valid email address.",
        });
      }
    }
  };

  const handleRemoveEmail = (emailToRemove: string) => {
    setEmails(normalizedEmails.filter((email) => email !== emailToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddEmail();
    }
  };

  const handleShare = async () => {
    if (!token) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "Please sign in again before updating sharing access.",
      });
      return;
    }

    setIsSaving(true);
    try {
      await updateInventoryItem(token, item.id, { sharedWith: normalizedEmails });
      onSharedWithUpdated?.(normalizedEmails);
      toast({
        title: "Sharing updated",
        description: `Saved access for ${normalizedEmails.length} ${normalizedEmails.length === 1 ? "person" : "people"}.`,
      });
      setOpen(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update sharing access.";
      toast({
        variant: "destructive",
        title: "Unable to update sharing",
        description: message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Share "{item.name}"</DialogTitle>
          <DialogDescription>
            Add the email addresses that should be able to view this inventory item.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email address</Label>
            <div className="flex gap-2">
                <Input
                id="email"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="user@example.com"
                disabled={isSaving}
                />
                 <Button type="button" onClick={handleAddEmail} disabled={isSaving}>Add</Button>
            </div>
            <p className="text-xs text-muted-foreground">Press Enter or comma to add an email.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {normalizedEmails.map((email) => (
              <Badge key={email} variant="secondary">
                {email}
                <button type="button" onClick={() => handleRemoveEmail(email)} className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5" disabled={isSaving}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSaving}>Cancel</Button>
          <Button type="button" onClick={() => void handleShare()} disabled={isSaving}>
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Save access
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

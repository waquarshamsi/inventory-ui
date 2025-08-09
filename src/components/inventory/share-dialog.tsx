"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { InventoryItem } from "@/lib/types"
import { X } from "lucide-react"

interface ShareDialogProps {
  item: InventoryItem
  children: React.ReactNode
}

export function ShareDialog({ item, children }: ShareDialogProps) {
  const [open, setOpen] = useState(false)
  const [emails, setEmails] = useState<string[]>(item.sharedWith || [])
  const [inputValue, setInputValue] = useState("")
  const { toast } = useToast()

  const handleAddEmail = () => {
    if (inputValue && !emails.includes(inputValue)) {
      // Basic email validation
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputValue)) {
        setEmails([...emails, inputValue])
        setInputValue("")
      } else {
        toast({
          variant: "destructive",
          title: "Invalid Email",
          description: "Please enter a valid email address.",
        })
      }
    }
  }

  const handleRemoveEmail = (emailToRemove: string) => {
    setEmails(emails.filter(email => email !== emailToRemove))
  }
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddEmail();
    }
  }

  const handleShare = () => {
    // In a real app, you'd call an API to save the shared list
    console.log(`Sharing item "${item.name}" with:`, emails)
    toast({
      title: "Item Shared",
      description: `Successfully shared ${item.name}.`,
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Share "{item.name}"</DialogTitle>
          <DialogDescription>
            Enter the email addresses of the users you want to share this item with.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email address</Label>
            <div className="flex gap-2">
                <Input
                id="email"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="user@example.com"
                />
                 <Button type="button" onClick={handleAddEmail}>Add</Button>
            </div>
            <p className="text-xs text-muted-foreground">Press Enter or comma to add an email.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {emails.map(email => (
              <Badge key={email} variant="secondary">
                {email}
                <button onClick={() => handleRemoveEmail(email)} className="ml-2 rounded-full hover:bg-muted-foreground/20 p-0.5">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="button" onClick={handleShare}>Save & Share</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

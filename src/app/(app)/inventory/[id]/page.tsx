"use client";

import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  fetchInventoryItem,
} from "@/lib/api";
import { mapApiItem } from "@/lib/inventory";
import type { InventoryItem } from "@/lib/types";
import { formatStatus } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  Calendar,
  DollarSign,
  Hash,
  ShieldCheck,
  User,
  Gift,
  MapPin,
  Clock,
  Share2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShareDialog } from "@/components/inventory/share-dialog";
import { Loader2 } from "lucide-react";
import { ReactNode, useCallback, useEffect, useState } from "react";

interface ItemDetailPageProps {
  params: { id: string };
}

export default function ItemDetailPage({ params }: ItemDetailPageProps) {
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
            Please sign in to view this inventory item.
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
      <div className="flex flex-col items-center justify-center text-center gap-4 p-4">
        <h1 className="text-2xl font-bold">Item Not Found</h1>
        <p>The item you are looking for does not exist or you do not have access.</p>
        <Link href="/inventory">
          <Button>Back to Inventory</Button>
        </Link>
      </div>
    );
  }

  const currentItem = item!;
  const isOwner = user?.id === currentItem.userId;

  return (
    <div className="mx-auto grid max-w-6xl flex-1 auto-rows-max gap-4">
      <div className="flex items-center gap-4">
        <Link href="/inventory">
          <Button variant="outline" size="icon" className="h-7 w-7">
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Back</span>
          </Button>
        </Link>
        <h1 className="flex-1 shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight sm:grow-0">
          {currentItem.name}
        </h1>
        <Badge variant="outline" className="ml-auto sm:ml-0">
          {formatStatus(currentItem.status)}
        </Badge>
        <div className="hidden items-center gap-2 md:ml-auto md:flex">
          {isOwner ? (
            <>
              <ShareDialog
                item={currentItem}
                onSharedWithUpdated={(sharedWith) =>
                  setItem((previous) => (previous ? { ...previous, sharedWith } : previous))
                }
              >
                <Button variant="outline">
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </ShareDialog>
              <Link href={`/inventory/${currentItem.id}/edit`}>
                <Button>Edit</Button>
              </Link>
            </>
          ) : (
            <Badge variant="secondary">Shared with you</Badge>
          )}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_250px] lg:grid-cols-3 lg:gap-8">
        <div className="grid auto-rows-max items-start gap-4 lg:col-span-2 lg:gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Item Details</CardTitle>
              <CardDescription>{currentItem.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableHead className="w-1/3">Category</TableHead>
                    <TableCell>
                      {currentItem.category}
                      {currentItem.subCategory && ` > ${currentItem.subCategory}`}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead>Purchase Date</TableHead>
                    <TableCell>
                      {currentItem.purchaseDate
                        ? new Date(currentItem.purchaseDate).toLocaleDateString()
                        : "N/A"}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead>Price</TableHead>
                    <TableCell>₹{Number(currentItem.price).toFixed(2)}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableHead>Quantity</TableHead>
                    <TableCell>{currentItem.quantity}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <InfoItem
                icon={<ShieldCheck className="h-5 w-5 text-muted-foreground" />}
                title="Warranty Ends"
                value={
                  currentItem.warrantyExpiryDate
                    ? new Date(currentItem.warrantyExpiryDate).toLocaleDateString()
                    : "No warranty info"
                }
              />
              <InfoItem
                icon={<User className="h-5 w-5 text-muted-foreground" />}
                title="Owner"
                value={currentItem.ownerInformation ?? "Unknown"}
              />
              <InfoItem
                icon={<Gift className="h-5 w-5 text-muted-foreground" />}
                title="Gift Status"
                value={currentItem.isGift ? "This was a gift" : "Self-purchased"}
              />
              <InfoItem
                icon={<Clock className="h-5 w-5 text-muted-foreground" />}
                title="Expiry Date"
                value={
                  currentItem.expiryDate
                    ? new Date(currentItem.expiryDate).toLocaleDateString()
                    : "No expiry"
                }
              />
              <InfoItem
                icon={<MapPin className="h-5 w-5 text-muted-foreground" />}
                title="Location"
                value={currentItem.location ?? "Not specified"}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
              {currentItem.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {currentItem.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No tags assigned yet.</p>
              )}
            </CardContent>
          </Card>
          {currentItem.sharedWith && currentItem.sharedWith.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Shared With</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {currentItem.sharedWith.map((email) => (
                    <Badge key={email} variant="outline">
                      {email}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
          {!isOwner && (
            <Card>
              <CardHeader>
                <CardTitle>Access</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  This item was shared with your account. You can view it here, but only the owner can edit or change sharing access.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Media</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative aspect-video overflow-hidden rounded-lg border">
              <Image
                src={
                  currentItem.imageUrl ||
                  `https://placehold.co/600x400?text=${encodeURIComponent(currentItem.name ?? "Item")}`
                }
                alt={currentItem.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Hash className="h-4 w-4" />
                <span>ID: {currentItem.id}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  Created:{" "}
                  {currentItem.createdAt
                    ? new Date(currentItem.createdAt).toLocaleString()
                    : "N/A"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                <span>Value: ₹{Number(currentItem.price).toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoItem({
  icon,
  title,
  value,
}: {
  icon: ReactNode;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1">{icon}</div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-muted-foreground text-sm">{value}</p>
      </div>
    </div>
  );
}

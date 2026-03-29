"use client";

import {
  AlertTriangle,
  Loader2,
  MapPin,
  Package,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CategoryPieChart } from "@/components/dashboard/category-pie-chart";
import { CategoryValueChart } from "@/components/dashboard/category-value-chart";
import { StatusDistributionChart } from "@/components/dashboard/status-distribution-chart";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { fetchInventoryItems } from "@/lib/api";
import { mapApiItem } from "@/lib/inventory";
import type { InventoryItem } from "@/lib/types";
import { type ReactNode, useEffect, useMemo, useState } from "react";

export function DashboardClient() {
  const { token, isAuthenticated, isLoading: authLoading, login } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!token || !isAuthenticated) {
      return;
    }

    let isActive = true;

    async function loadInventory() {
      setIsLoading(true);
      try {
        const data = await fetchInventoryItems(token);
        if (isActive) {
          setItems(data.map(mapApiItem));
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Failed to load inventory.";
        if (isActive) {
          toast({
            variant: "destructive",
            title: "Unable to load dashboard data",
            description: message,
          });
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadInventory();

    return () => {
      isActive = false;
    };
  }, [token, isAuthenticated, toast]);

  const stats = useMemo(() => computeStats(items), [items]);
  const upcomingExpiries = useMemo(() => getUpcoming(items, "expiryDate"), [items]);
  const upcomingWarrantyExpiries = useMemo(
    () => getUpcoming(items, "warrantyExpiryDate"),
    [items],
  );

  if (authLoading || isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading dashboard insights...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !token) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-center">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Sign in required</h2>
          <p className="text-muted-foreground mt-2">
            Please sign in to view your personalized dashboard.
          </p>
          <Button type="button" onClick={() => void login()}>
            Go to login
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyState />;
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <SummaryCard
          title="Total Inventory Value"
          value={`₹${stats.totalValue.toFixed(2)}`}
          helper="Based on purchase price of all items"
        />
        <SummaryCard
          title="Total Items"
          value={`${stats.totalItems}`}
          helper="Across all categories and locations"
          icon={<Package className="h-4 w-4 text-muted-foreground" />}
        />
        <SummaryCard
          title="Costliest Item"
          value={stats.costliestItem?.name ?? "N/A"}
          helper={
            stats.costliestItem
              ? `at ₹${Number(stats.costliestItem.price).toFixed(2)}`
              : "Add more items to see insights"
          }
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
        />
        <SummaryCard
          title="Highest Quantity"
          value={stats.highestQuantityItem?.name ?? "N/A"}
          helper={
            stats.highestQuantityItem
              ? `${stats.highestQuantityItem.quantity} units`
              : "Add more items to see insights"
          }
          icon={<TrendingDown className="h-4 w-4 text-muted-foreground" />}
        />
      </div>

      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Inventory Value by Category</CardTitle>
            <CardDescription>
              How the total value is distributed across categories.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <CategoryValueChart items={items} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Item Locations</CardTitle>
            <CardDescription>Count of items stored in different locations.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(stats.locationCounts).map(([location, count]) => (
                <div key={location} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{location}</span>
                  </div>
                  <Badge variant="secondary">
                    {count} {count > 1 ? "items" : "item"}
                  </Badge>
                </div>
              ))}
              {Object.keys(stats.locationCounts).length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Add locations to your items to see distribution here.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
            <CardDescription>Number of items per category.</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryPieChart items={items} />
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
            <CardDescription>How many items are in each status.</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusDistributionChart items={items} />
          </CardContent>
        </Card>

        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Upcoming Expiries</CardTitle>
            <CardDescription>
              Items with approaching expiration or warranty end dates.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-8 md:grid-cols-2">
            <UpcomingTable
              title="Item Expiry Dates"
              icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
              items={upcomingExpiries}
              dateKey="expiryDate"
              emptyLabel="No upcoming expiries in the next 90 days."
            />
            <UpcomingTable
              title="Warranty Expirations"
              icon={<ShieldAlert className="h-5 w-5 text-primary" />}
              items={upcomingWarrantyExpiries}
              dateKey="warrantyExpiryDate"
              emptyLabel="No upcoming warranty expirations in the next 90 days."
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function SummaryCard({
  title,
  value,
  helper,
  icon,
}: {
  title: string;
  value: string;
  helper: string;
  icon?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon ?? <span className="text-muted-foreground">₹</span>}
      </CardHeader>
      <CardContent>
        <div className="truncate text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{helper}</p>
      </CardContent>
    </Card>
  );
}

function UpcomingTable({
  title,
  icon,
  items,
  dateKey,
  emptyLabel,
}: {
  title: string;
  icon: ReactNode;
  items: InventoryItem[];
  dateKey: "expiryDate" | "warrantyExpiryDate";
  emptyLabel: string;
}) {
  return (
    <div>
      <h3 className="mb-2 flex items-center gap-2 font-semibold">
        {icon}
        {title}
      </h3>
      {items.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <Link href={`/inventory/${item.id}`} className="hover:underline">
                    {item.name}
                  </Link>
                </TableCell>
                <TableCell>
                  {item[dateKey] ? new Date(item[dateKey] as string).toLocaleDateString() : "N/A"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <p className="text-sm text-muted-foreground">{emptyLabel}</p>
      )}
    </div>
  );
}

function computeStats(items: InventoryItem[]) {
  if (items.length === 0) {
    return {
      totalValue: 0,
      totalItems: 0,
      costliestItem: undefined,
      highestQuantityItem: undefined,
      locationCounts: {} as Record<string, number>,
    };
  }

  const totalValue = items.reduce(
    (acc, item) => acc + Number(item.price ?? 0) * Number(item.quantity ?? 0),
    0,
  );
  const totalItems = items.reduce((acc, item) => acc + Number(item.quantity ?? 0), 0);
  const costliestItem = items.reduce((max, item) =>
    Number(item.price ?? 0) > Number(max.price ?? 0) ? item : max,
  );
  const highestQuantityItem = items.reduce((max, item) =>
    Number(item.quantity ?? 0) > Number(max.quantity ?? 0) ? item : max,
  );
  const locationCounts = items.reduce((acc, item) => {
    if (item.location) {
      acc[item.location] = (acc[item.location] ?? 0) + Number(item.quantity ?? 0);
    }
    return acc;
  }, {} as Record<string, number>);

  return {
    totalValue,
    totalItems,
    costliestItem,
    highestQuantityItem,
    locationCounts,
  };
}

function getUpcoming(items: InventoryItem[], key: "expiryDate" | "warrantyExpiryDate") {
  const now = Date.now();
  const horizon = now + 90 * 24 * 60 * 60 * 1000;

  return items
    .filter((item) => {
      const value = item[key];
      if (!value) {
        return false;
      }
      const time = new Date(value).getTime();
      return time >= now && time <= horizon;
    })
    .sort((a, b) => new Date(a[key] ?? 0).getTime() - new Date(b[key] ?? 0).getTime())
    .slice(0, 5);
}

function EmptyState() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your dashboard is waiting for data</CardTitle>
        <CardDescription>
          Add your first inventory item to unlock insights about value, status, and locations.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Link href="/inventory/new" className="text-primary underline">
          Add an item now
        </Link>
      </CardContent>
    </Card>
  );
}

import type { Metadata } from "next";
import { DollarSign, Package, TrendingUp, TrendingDown, MapPin, AlertTriangle, ShieldAlert } from "lucide-react";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { mockInventory } from "@/lib/data";
import { InventoryItem } from "@/lib/types";
import { CategoryValueChart } from "@/components/dashboard/category-value-chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CategoryPieChart } from "@/components/dashboard/category-pie-chart";
import { StatusDistributionChart } from "@/components/dashboard/status-distribution-chart";

export const metadata: Metadata = {
  title: "Dashboard - Personal Inventory Keeper",
};

// TODO: Backend should ensure that amounts are converted using forex rates based on the requested currency.
function getDashboardStats() {
    const totalValue = mockInventory.reduce((acc, item) => acc + item.price * item.quantity, 0);
    const totalItems = mockInventory.reduce((acc, item) => acc + item.quantity, 0);
    
    const costliestItem = mockInventory.reduce((max, item) => (item.price > max.price ? item : max), mockInventory[0]);
    
    const mostQuantityItem = mockInventory.reduce((max, item) => (item.quantity > max.quantity ? item : max), mockInventory[0]);
    
    const locationCounts = mockInventory.reduce((acc, item) => {
        if (item.location) {
            acc[item.location] = (acc[item.location] || 0) + item.quantity;
        }
        return acc;
    }, {} as Record<string, number>);

    const upcomingExpiries = mockInventory
        .filter(item => item.expiryDate && new Date(item.expiryDate) > new Date())
        .sort((a, b) => new Date(a.expiryDate!).getTime() - new Date(b.expiryDate!).getTime())
        .slice(0, 5);

    const upcomingWarrantyExpiries = mockInventory
        .filter(item => {
             // A bit of hacky logic to parse warranty end date
            const match = item.warrantyDetails.match(/until (.*)/);
            if (!match) return false;
            const expiry = new Date(match[1]);
            return expiry > new Date();
        })
        .sort((a, b) => {
            const aMatch = a.warrantyDetails.match(/until (.*)/);
            const bMatch = b.warrantyDetails.match(/until (.*)/);
            if(!aMatch || !bMatch) return 0;
            return new Date(aMatch[1]).getTime() - new Date(bMatch[1]).getTime();
        })
        .slice(0, 5);


    return {
        totalValue,
        totalItems,
        costliestItem,
        mostQuantityItem,
        locationCounts,
        upcomingExpiries,
        upcomingWarrantyExpiries,
    };
}

export default function DashboardPage() {
    const { 
        totalValue, 
        totalItems, 
        costliestItem, 
        mostQuantityItem, 
        locationCounts, 
        upcomingExpiries,
        upcomingWarrantyExpiries 
    } = getDashboardStats();

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Inventory Value
            </CardTitle>
            <span className="text-muted-foreground">₹</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              Based on purchase price of all items
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">
              Across all categories and locations
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Costliest Item
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold truncate">{costliestItem.name}</div>
            <p className="text-xs text-muted-foreground">
              at ₹{costliestItem.price.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Highest Quantity</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold truncate">{mostQuantityItem.name}</div>
            <p className="text-xs text-muted-foreground">
              {mostQuantityItem.quantity} units
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Inventory Value by Category</CardTitle>
            <CardDescription>How the total value is distributed across categories.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <CategoryValueChart />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
              <CardTitle>Item Locations</CardTitle>
              <CardDescription>Count of items stored in different locations.</CardDescription>
          </CardHeader>
          <CardContent>
              <div className="space-y-4">
              {Object.entries(locationCounts).map(([location, count]) => (
                  <div key={location} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                          <MapPin className="h-5 w-5 text-muted-foreground" />
                          <span className="font-medium">{location}</span>
                      </div>
                      <Badge variant="secondary">{count} {count > 1 ? 'items' : 'item'}</Badge>
                  </div>
              ))}
              </div>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Category Distribution</CardTitle>
                <CardDescription>Number of items per category.</CardDescription>
            </CardHeader>
            <CardContent>
                <CategoryPieChart />
            </CardContent>
        </Card>

        <Card className="xl:col-span-2">
            <CardHeader>
                <CardTitle>Status Distribution</CardTitle>
                <CardDescription>How many items are in each status.</CardDescription>
            </CardHeader>
            <CardContent>
                <StatusDistributionChart />
            </CardContent>
        </Card>


        <Card className="xl:col-span-3">
            <CardHeader>
                <CardTitle>Upcoming Expiries</CardTitle>
                <CardDescription>Items with approaching expiration or warranty end dates.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-8 md:grid-cols-2">
                <div>
                    <h3 className="font-semibold flex items-center gap-2 mb-2"><AlertTriangle className="h-5 w-5 text-amber-500" /> Item Expiry Dates</h3>
                    {upcomingExpiries.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item</TableHead>
                                    <TableHead className="text-right">Expires On</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {upcomingExpiries.map(item => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            <Link href={`/inventory/${item.id}`} className="font-medium hover:underline">{item.name}</Link>
                                        </TableCell>
                                        <TableCell className="text-right">{new Date(item.expiryDate!).toLocaleDateString()}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <p className="text-sm text-muted-foreground py-4 text-center">No upcoming item expiries.</p>
                    )}
                </div>
                 <div>
                    <h3 className="font-semibold flex items-center gap-2 mb-2"><ShieldAlert className="h-5 w-5 text-blue-500" /> Warranty Expiry Dates</h3>
                    {upcomingWarrantyExpiries.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item</TableHead>
                                    <TableHead className="text-right">Warranty Ends</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {upcomingWarrantyExpiries.map(item => (
                                    <TableRow key={item.id}>
                                        <TableCell>
                                            <Link href={`/inventory/${item.id}`} className="font-medium hover:underline">{item.name}</Link>
                                        </TableCell>
                                        <TableCell className="text-right">{item.warrantyDetails.match(/until (.*)/)?.[1]}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <p className="text-sm text-muted-foreground py-4 text-center">No upcoming warranty expiries.</p>
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </>
  );
}

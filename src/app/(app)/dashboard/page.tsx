import type { Metadata } from "next";
import { DollarSign, Package, Users, Activity } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CategoryPieChart } from "@/components/dashboard/category-pie-chart";
import { InventoryValueChart } from "@/components/dashboard/inventory-value-chart";
import { StatusDistributionChart } from "@/components/dashboard/status-distribution-chart";

export const metadata: Metadata = {
  title: "Dashboard - Personal Inventory Keeper",
};

export default function DashboardPage() {
  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Inventory Value
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$4,253.99</div>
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
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">
              +2 from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Items In Use
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">
              vs. 3 disposed/sold/donated
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Oldest Item</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Old Smartphone</div>
            <p className="text-xs text-muted-foreground">
              Purchased in 2018
            </p>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Inventory Value Over Time</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <InventoryValueChart />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Items by Category</CardTitle>
            <p className="text-sm text-muted-foreground">Distribution of items across different categories.</p>
          </CardHeader>
          <CardContent>
            <CategoryPieChart />
          </CardContent>
        </Card>
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
            <p className="text-sm text-muted-foreground">How your items are currently categorized by status.</p>
          </CardHeader>
          <CardContent>
            <StatusDistributionChart />
          </CardContent>
        </Card>
      </div>
    </>
  );
}

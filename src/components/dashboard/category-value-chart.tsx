
"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { InventoryItem } from "@/lib/types";

const chartConfig = {
  value: {
    label: "Value (₹)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

interface CategoryValueChartProps {
  items: InventoryItem[];
}

export function CategoryValueChart({ items }: CategoryValueChartProps) {
  const chartData = useMemo(() => {
    const categoryValues = items.reduce((acc, item) => {
      const value = Number(item.price ?? 0) * Number(item.quantity ?? 0);
      const categoryKey = item.category ?? "Uncategorized";
      acc[categoryKey] = (acc[categoryKey] ?? 0) + value;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryValues).map(([category, value]) => ({
      category,
      value,
    }));
  }, [items]);

  return (
    <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
      <ResponsiveContainer>
        <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20 }}>
          <CartesianGrid horizontal={false} />
          <YAxis
            dataKey="category"
            type="category"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            width={120}
          />
          <XAxis dataKey="value" type="number" hide />
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
          <Bar dataKey="value" fill="var(--color-value)" radius={5} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

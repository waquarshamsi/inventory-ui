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
import { formatStatus } from "@/lib/utils";

const chartConfig = {
  count: {
    label: "Item Count",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

interface StatusDistributionChartProps {
  items: InventoryItem[];
}

export function StatusDistributionChart({ items }: StatusDistributionChartProps) {
  const chartData = useMemo(() => {
    const counts = items.reduce((acc, item) => {
      const status = formatStatus(item.status);
      acc[status] = (acc[status] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts).map(([status, count]) => ({
      status,
      count,
    }));
  }, [items]);

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <ResponsiveContainer>
        <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
          <CartesianGrid horizontal={false} />
          <YAxis
            dataKey="status"
            type="category"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            width={120}
          />
          <XAxis dataKey="count" type="number" hide />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Bar dataKey="count" fill="var(--color-count)" radius={5} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

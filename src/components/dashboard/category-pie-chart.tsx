"use client";

import { useMemo } from "react";
import { Pie, PieChart, ResponsiveContainer, Cell } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { InventoryItem } from "@/lib/types";

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-6))",
];

interface CategoryPieChartProps {
  items: InventoryItem[];
}

export function CategoryPieChart({ items }: CategoryPieChartProps) {
  const { data, config } = useMemo(() => {
    const counts = items.reduce((acc, item) => {
      const category = item.category ?? "Uncategorized";
      acc[category] = (acc[category] ?? 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const entries = Object.entries(counts);
    const chartData = entries.map(([name, value], index) => ({
      name,
      value,
      fill: COLORS[index % COLORS.length],
    }));

    const chartConfig: ChartConfig = {
      value: { label: "Items" },
    };
    chartData.forEach((entry, index) => {
      const key = entry.name.toLowerCase().replace(/\s+/g, "_");
      chartConfig[key] = { label: entry.name, color: COLORS[index % COLORS.length] };
    });

    return { data: chartData, config: chartConfig };
  }, [items]);

  return (
    <ChartContainer config={config} className="mx-auto aspect-square h-[250px]">
      <ResponsiveContainer>
        <PieChart>
          <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            strokeWidth={5}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <ChartLegend
            content={<ChartLegendContent nameKey="name" />}
            className="-translate-y-[2px] flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

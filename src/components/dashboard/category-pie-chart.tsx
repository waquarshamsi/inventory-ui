"use client"

import { Pie, PieChart, ResponsiveContainer, Cell } from "recharts"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartData = [
  { name: "Electronics", value: 3, fill: "var(--color-electronics)" },
  { name: "Apparel", value: 2, fill: "var(--color-apparel)" },
  { name: "Accessories", value: 1, fill: "var(--color-accessories)" },
  { name: "Books", value: 1, fill: "var(--color-books)" },
  { name: "Hobbies", value: 1, fill: "var(--color-hobbies)" },
]

const chartConfig = {
  value: {
    label: "Items",
  },
  electronics: {
    label: "Electronics",
    color: "hsl(var(--chart-1))",
  },
  apparel: {
    label: "Apparel",
    color: "hsl(var(--chart-2))",
  },
  accessories: {
    label: "Accessories",
    color: "hsl(var(--chart-3))",
  },
  books: {
    label: "Books",
    color: "hsl(var(--chart-4))",
  },
  hobbies: {
    label: "Hobbies",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig

export function CategoryPieChart() {
  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square h-[250px]"
    >
      <ResponsiveContainer>
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            strokeWidth={5}
          >
             {chartData.map((entry, index) => (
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
  )
}

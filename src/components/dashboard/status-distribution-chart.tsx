"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent
} from "@/components/ui/chart"

const chartData = [
  { status: "In Use", count: 5 },
  { status: "Donated", count: 1 },
  { status: "Sold", count: 1 },
  { status: "Out of Order", count: 1 },
  { status: "Discarded", count: 0 },
]

const chartConfig = {
  count: {
    label: "Item Count",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig

export function StatusDistributionChart() {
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
                    width={80}
                />
                <XAxis dataKey="count" type="number" hide />
                <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--color-count)" radius={5} />
            </BarChart>
        </ResponsiveContainer>
    </ChartContainer>
  )
}

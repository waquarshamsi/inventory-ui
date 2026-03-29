"use client"

import { Bar, BarChart, CartesianGrid, XAxis, ResponsiveContainer } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartData = [
  { year: "2018", value: 150 },
  { year: "2019", value: 300 },
  { year: "2020", value: 250 },
  { year: "2021", value: 125 },
  { year: "2022", value: 80 },
  { year: "2023", value: 3028.99 },
]

const chartConfig = {
  value: {
    label: "Value ($)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig

export function InventoryValueChart() {
  return (
    <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
        <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                dataKey="year"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                />
                <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
                />
                <Bar dataKey="value" fill="var(--color-value)" radius={8} />
            </BarChart>
        </ResponsiveContainer>
    </ChartContainer>
  )
}

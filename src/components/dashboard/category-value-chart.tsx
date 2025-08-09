
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { mockInventory } from "@/lib/data"

// TODO: Backend should ensure that amounts are converted using forex rates based on the requested currency.
// Calculate total value per category
const categoryValues = mockInventory.reduce((acc, item) => {
    const value = item.price * item.quantity;
    if (!acc[item.category]) {
        acc[item.category] = 0;
    }
    acc[item.category] += value;
    return acc;
}, {} as Record<string, number>);

const chartData = Object.entries(categoryValues).map(([category, value]) => ({
  category,
  value,
}));


const chartConfig = {
  value: {
    label: "Value (₹)",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig

export function CategoryValueChart() {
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
                    width={80}
                />
                <XAxis dataKey="value" type="number" hide />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                />
                <Bar dataKey="value" fill="var(--color-value)" radius={5} />
            </BarChart>
        </ResponsiveContainer>
    </ChartContainer>
  )
}

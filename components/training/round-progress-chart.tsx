"use client"

import {
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { buildChartData } from "@/lib/training/stats"

const chartConfig = {
  wrongGuesses: {
    label: "Wrong guesses",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig

type RoundProgressChartProps = {
  roundsHistory: number[]
}

export function RoundProgressChart({ roundsHistory }: RoundProgressChartProps) {
  const chartData = buildChartData(roundsHistory)

  if (chartData.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Complete a round to see your progress chart.
      </p>
    )
  }

  return (
    <ChartContainer config={chartConfig} className="aspect-[2/1] w-full">
      <LineChart data={chartData} margin={{ left: 0, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="round"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          label={{ value: "Round", position: "insideBottom", offset: -4 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          allowDecimals={false}
          label={{
            value: "Wrong guesses",
            angle: -90,
            position: "insideLeft",
          }}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Line
          type="monotone"
          dataKey="wrongGuesses"
          stroke="var(--color-wrongGuesses)"
          strokeWidth={2}
          dot={{ r: 3 }}
        />
      </LineChart>
    </ChartContainer>
  )
}

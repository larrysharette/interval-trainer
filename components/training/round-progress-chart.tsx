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
import type { TrainingRoundGrade } from "@/lib/training/grading"

const chartConfig = {
  roundAccuracy: {
    label: "Round accuracy",
    color: "var(--chart-1)",
  },
  trendAccuracy: {
    label: "Trend",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

type RoundProgressChartProps = {
  roundsHistory: TrainingRoundGrade[]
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
          domain={[0, 100]}
          label={{
            value: "Round accuracy",
            angle: -90,
            position: "insideLeft",
          }}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              formatter={(value, name, item) => {
                if (name === "roundAccuracy") {
                  const grade = item.payload?.letterGrade
                  return [
                    `${value}${grade ? ` (${grade})` : ""}`,
                    "Round accuracy",
                  ]
                }
                return [value, "Trend"]
              }}
            />
          }
        />
        <Line
          type="monotone"
          dataKey="roundAccuracy"
          stroke="var(--color-roundAccuracy)"
          strokeWidth={2}
          dot={{ r: 3 }}
        />
        <Line
          type="monotone"
          dataKey="trendAccuracy"
          stroke="var(--color-trendAccuracy)"
          strokeWidth={2}
          strokeDasharray="6 4"
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  )
}

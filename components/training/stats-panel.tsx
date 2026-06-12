"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { computeRecentAvgWrongPerRound } from "@/lib/training/stats"
import type { TrainingStats } from "@/hooks/use-training-game"

type StatsPanelProps = {
  stats: TrainingStats
}

export function StatsPanel({ stats }: StatsPanelProps) {
  const recentAvg = computeRecentAvgWrongPerRound(stats.roundsHistory, 5)
  const showTrend = recentAvg !== null
  const isImproving = showTrend && recentAvg < stats.avgWrongPerRound
  const isDeclining = showTrend && recentAvg > stats.avgWrongPerRound

  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="secondary">Correct: {stats.totalCorrect}</Badge>
      <Badge variant="secondary">Wrong: {stats.totalWrong}</Badge>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">
          Avg wrong/round: {stats.avgWrongPerRound.toFixed(1)}
        </Badge>
        {showTrend ? (
          <Badge
            variant="secondary"
            className={cn(
              isImproving &&
                "border-green-600/30 bg-green-600/10 text-green-700 dark:text-green-400",
              isDeclining &&
                "border-destructive/30 bg-destructive/10 text-destructive"
            )}
          >
            Last 5 avg: {recentAvg.toFixed(1)}
          </Badge>
        ) : null}
      </div>
      <Badge variant="secondary">
        Accuracy: {stats.accuracy.toFixed(1)}%
      </Badge>
    </div>
  )
}

"use client"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { computeRecentAvgRoundAccuracy } from "@/lib/training/stats"
import type { TrainingStats } from "@/hooks/use-training-game"

type StatsPanelProps = {
  stats: TrainingStats
}

function gradeBadgeVariant(
  letter: NonNullable<TrainingStats["overallGrade"]>["letterGrade"]
): "default" | "secondary" | "destructive" | "outline" {
  if (letter === "A" || letter === "B") return "default"
  if (letter === "C" || letter === "D") return "secondary"
  return "destructive"
}

export function StatsPanel({ stats }: StatsPanelProps) {
  const recentAvg = computeRecentAvgRoundAccuracy(stats.roundsHistory, 5)
  const showTrend = recentAvg !== null && stats.roundsHistory.length > 0
  const isImproving = showTrend && recentAvg > stats.avgRoundAccuracy
  const isDeclining = showTrend && recentAvg < stats.avgRoundAccuracy

  return (
    <div className="flex flex-wrap gap-2">
      {stats.overallGrade ? (
        <Badge variant={gradeBadgeVariant(stats.overallGrade.letterGrade)}>
          Overall: {stats.overallGrade.letterGrade} (
          {stats.overallGrade.compositeScore})
        </Badge>
      ) : null}
      <Badge variant="secondary">
        Avg round: {stats.avgRoundAccuracy.toFixed(1)}
      </Badge>
      <div className="flex flex-wrap items-center gap-2">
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
      <Badge variant="outline">Correct: {stats.totalCorrect}</Badge>
      <Badge variant="outline">Wrong: {stats.totalWrong}</Badge>
    </div>
  )
}

"use client"

import { Badge } from "@/components/ui/badge"
import { formatReactionTime } from "@/lib/playground/grading"
import type { TrainingRoundGrade } from "@/lib/training/grading"

type TrainingGradePanelProps = {
  grade: TrainingRoundGrade
}

function gradeBadgeVariant(
  letter: TrainingRoundGrade["letterGrade"]
): "default" | "secondary" | "destructive" | "outline" {
  if (letter === "A" || letter === "B") return "default"
  if (letter === "C" || letter === "D") return "secondary"
  return "destructive"
}

export function TrainingGradePanel({ grade }: TrainingGradePanelProps) {
  return (
    <div className="flex flex-col gap-4 rounded-none border border-border p-4">
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-3">
          <p className="text-5xl font-semibold tabular-nums">
            {grade.compositeScore}
          </p>
          <Badge
            variant={gradeBadgeVariant(grade.letterGrade)}
            className="px-3 py-1 text-lg"
          >
            {grade.letterGrade}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">Round grade</p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Reaction time</p>
          <p className="font-medium tabular-nums">
            {formatReactionTime(grade.reactionTimeMs)}
          </p>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Wrong guesses</p>
          <p className="font-medium tabular-nums">{grade.wrongGuessCount}</p>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Avg guess distance</p>
          <p className="font-medium tabular-nums">
            {grade.avgGuessDistance.toFixed(1)} st
          </p>
        </div>
        <div className="rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Accuracy score</p>
          <p className="font-medium tabular-nums">{grade.accuracyScore}</p>
        </div>
        <div className="col-span-2 rounded-md border border-border p-3">
          <p className="text-xs text-muted-foreground">Speed score</p>
          <p className="font-medium tabular-nums">{grade.speedScore}</p>
        </div>
      </div>
    </div>
  )
}

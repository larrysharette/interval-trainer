"use client"

import { useEffect, useState } from "react"
import { HistoryIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/ui/empty-state"
import { computeQuizLetterGrade } from "@/lib/quiz/scoring"
import { getQuizHistory, type QuizResult } from "@/lib/quiz/storage"
import { cn } from "@/lib/utils"

export function QuizHistory() {
  const [history, setHistory] = useState<QuizResult[]>([])

  useEffect(() => {
    setHistory(getQuizHistory())
  }, [])

  if (history.length === 0) {
    return (
      <EmptyState
        icon={HistoryIcon}
        title="No quiz history yet"
        description="Complete a quiz to see your scores here."
      />
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {history.map((entry) => {
        const letter = computeQuizLetterGrade(entry.overallGrade)
        return (
          <div
            key={entry.id}
            className={cn(
              "flex flex-wrap items-center justify-between gap-2 border border-border p-3",
              "transition-colors hover:bg-muted/50"
            )}
          >
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{entry.date}</span>
              <span className="text-xs text-muted-foreground">
                {entry.numberCorrect} correct · {entry.numberWrong} wrong ·{" "}
                {entry.numberSkipsUsed} skips · {entry.numberLifeLinesUsed}{" "}
                lifelines
              </span>
            </div>
            <Badge className="font-mono">
              {letter} ({entry.overallGrade})
            </Badge>
          </div>
        )
      })}
    </div>
  )
}

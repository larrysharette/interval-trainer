"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { computeQuizLetterGrade } from "@/lib/quiz/scoring"
import type { QuizSummary } from "@/hooks/use-quick-quiz"
import {
  type QuizRoundLifeline,
  type QuizRoundRecord,
} from "@/lib/quiz/round-history"
import { getQuizRoundTypeLabel } from "@/lib/quiz/round-labels"
import { cn } from "@/lib/utils"

type QuizResultsProps = {
  summary: QuizSummary
  onPlayAgain: () => void
}

function lifelineLabel(lifeline: QuizRoundLifeline): string {
  switch (lifeline) {
    case "fiftyFifty":
      return "50/50"
    case "guessTwice":
      return "Guess Twice"
    case "skip":
      return "Skip"
  }
}

function outcomeLabel(record: QuizRoundRecord): string {
  switch (record.outcome) {
    case "correct":
      return "Correct"
    case "wrong":
      return "Wrong"
    case "skip":
      return "Skipped"
    case "timeout":
      return "Timed out"
  }
}

function RoundResultRow({ record }: { record: QuizRoundRecord }) {
  const isCorrect = record.outcome === "correct"

  return (
    <div className="flex flex-col gap-1 rounded-none border border-border p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">
          Round {record.roundNumber} · {getQuizRoundTypeLabel(record.type)}
        </span>
        <Badge
          variant={isCorrect ? "default" : "secondary"}
          className={cn(
            !isCorrect && record.outcome !== "skip" && "text-destructive"
          )}
        >
          {outcomeLabel(record)}
        </Badge>
      </div>
      <p className="text-muted-foreground">
        Answer:{" "}
        <span className="text-foreground">{record.correctAnswerLabel}</span>
        {record.userAnswerLabel && !isCorrect ? (
          <>
            {" · "}
            You:{" "}
            <span className="text-foreground">{record.userAnswerLabel}</span>
          </>
        ) : null}
      </p>
      {record.lifelinesUsed.length > 0 ? (
        <p className="text-xs text-muted-foreground">
          Lifelines:{" "}
          {record.lifelinesUsed.map(lifelineLabel).join(", ")}
        </p>
      ) : null}
    </div>
  )
}

export function QuizResults({ summary, onPlayAgain }: QuizResultsProps) {
  const letterGrade = computeQuizLetterGrade(summary.overallGrade)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 py-4">
        <p className="text-sm text-muted-foreground">Quiz complete</p>
        <p className="font-mono text-6xl font-semibold tracking-tight">
          {letterGrade}
        </p>
        <p className="font-mono text-lg text-muted-foreground">
          {summary.overallGrade} / 100
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <Badge variant="outline">Correct: {summary.numberCorrect}</Badge>
        <Badge variant="outline">Wrong: {summary.numberWrong}</Badge>
        <Badge variant="outline">Skips: {summary.numberSkipsUsed}</Badge>
        <Badge variant="outline">
          Lifelines: {summary.numberLifeLinesUsed}
        </Badge>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">Round breakdown</h3>
        <div className="flex max-h-80 flex-col gap-2 overflow-y-auto">
          {summary.roundRecords.map((record) => (
            <RoundResultRow key={record.roundNumber} record={record} />
          ))}
        </div>
      </div>

      <Button type="button" size="lg" onClick={onPlayAgain}>
        Play Again
      </Button>
    </div>
  )
}

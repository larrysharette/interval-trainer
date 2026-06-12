"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type AnswerOption<T extends string = string> = {
  id: T
  label: string
  shortLabel?: string
}

type AnswerGridProps<T extends string = string> = {
  options: AnswerOption<T>[]
  disabledAnswers: Set<T>
  correctAnswer: T | null
  phase: "idle" | "playing" | "correct"
  onSelect: (answer: T) => void
}

export function AnswerGrid<T extends string>({
  options,
  disabledAnswers,
  correctAnswer,
  phase,
  onSelect,
}: AnswerGridProps<T>) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {options.map((option) => {
        const isWrong = disabledAnswers.has(option.id)
        const isCorrect = correctAnswer === option.id
        const isRoundComplete = phase === "correct"

        return (
          <Button
            key={option.id}
            type="button"
            variant={isWrong ? "destructive" : "outline"}
            className={cn(
              "h-auto min-h-10 py-2",
              isCorrect &&
                "border-green-600 bg-green-600/15 text-green-700 hover:bg-green-600/20 dark:text-green-400"
            )}
            disabled={isWrong || isRoundComplete}
            title={option.label}
            onClick={() => onSelect(option.id)}
          >
            <span className="hidden sm:inline">{option.label}</span>
            <span className="sm:hidden">{option.shortLabel ?? option.label}</span>
          </Button>
        )
      })}
    </div>
  )
}

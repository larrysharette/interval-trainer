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
  isInputLocked?: boolean
}

export function AnswerGrid<T extends string>({
  options,
  disabledAnswers,
  correctAnswer,
  phase,
  onSelect,
  isInputLocked = false,
}: AnswerGridProps<T>) {
  const isRoundComplete = phase === "correct"

  return (
    <div
      className={cn(
        "grid grid-cols-3 gap-2 sm:grid-cols-4",
        isInputLocked && "pointer-events-none opacity-50"
      )}
    >
      {options.map((option) => {
        const isWrong = disabledAnswers.has(option.id)
        const isCorrect = correctAnswer === option.id

        return (
          <Button
            key={option.id}
            type="button"
            variant={isWrong ? "destructive" : "outline"}
            className={cn(
              "h-auto min-h-11 py-2",
              isCorrect &&
                "border-success bg-success/15 text-success hover:bg-success/20"
            )}
            disabled={isWrong || isRoundComplete || isInputLocked}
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

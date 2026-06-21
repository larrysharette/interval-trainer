"use client"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { QuizChoiceOption } from "@/lib/quiz/choices"

type QuizChoiceGridProps = {
  options: QuizChoiceOption[]
  onSelect: (id: string) => void
  disabled?: boolean
  selectedId?: string | null
  correctId?: string | null
  showResults?: boolean
}

export function QuizChoiceGrid({
  options,
  onSelect,
  disabled = false,
  selectedId = null,
  correctId = null,
  showResults = false,
}: QuizChoiceGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-2 min-[420px]:grid-cols-2",
        disabled && "pointer-events-none"
      )}
    >
      {options.map((option) => {
        const isSelected = selectedId === option.id
        const isCorrect = correctId === option.id
        const isWrongSelection = showResults && isSelected && !isCorrect

        return (
          <Button
            key={option.id}
            type="button"
            variant={isWrongSelection ? "destructive" : "outline"}
            className={cn(
              "h-auto min-h-11 py-3",
              showResults &&
                isCorrect &&
                "border-green-600 bg-green-600/15 text-green-700 dark:text-green-400",
              option.disabled && !showResults && "opacity-40"
            )}
            disabled={disabled || option.disabled}
            onClick={() => onSelect(option.id)}
          >
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}

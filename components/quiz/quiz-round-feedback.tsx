"use client"

import { cn } from "@/lib/utils"
import type { QuizRoundFeedback } from "@/lib/quiz/round-history"

type QuizRoundFeedbackBannerProps = {
  feedback: QuizRoundFeedback
}

export function QuizRoundFeedbackBanner({
  feedback,
}: QuizRoundFeedbackBannerProps) {
  const isCorrect = feedback.outcome === "correct"

  return (
    <div
      className={cn(
        "rounded-none border p-4 text-center",
        isCorrect
          ? "border-green-600/30 bg-green-600/10"
          : "border-destructive/30 bg-destructive/10"
      )}
    >
      <p
        className={cn(
          "text-sm font-semibold",
          isCorrect
            ? "text-green-700 dark:text-green-400"
            : "text-destructive"
        )}
      >
        {feedback.outcome === "correct"
          ? "Correct!"
          : feedback.outcome === "skip"
            ? "Skipped"
            : feedback.outcome === "timeout"
              ? "Time's up"
              : "Incorrect"}
      </p>
      {!isCorrect ? (
        <p className="mt-1 text-sm text-muted-foreground">
          The answer was{" "}
          <span className="font-medium text-foreground">
            {feedback.correctAnswerLabel}
          </span>
          {feedback.userAnswerLabel ? (
            <>
              {" "}
              (you chose{" "}
              <span className="font-medium text-foreground">
                {feedback.userAnswerLabel}
              </span>
              )
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  )
}

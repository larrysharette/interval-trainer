"use client"

import { Button } from "@/components/ui/button"
import { MAX_SKIPS } from "@/hooks/use-quick-quiz"

type QuizLifelinesProps = {
  isPitchRound: boolean
  fiftyFiftyUsed: boolean
  guessTwiceUsed: boolean
  skipsUsed: number
  onFiftyFifty: () => void
  onGuessTwice: () => void
  onSkip: () => void
  disabled?: boolean
}

export function QuizLifelines({
  isPitchRound,
  fiftyFiftyUsed,
  guessTwiceUsed,
  skipsUsed,
  onFiftyFifty,
  onGuessTwice,
  onSkip,
  disabled = false,
}: QuizLifelinesProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || fiftyFiftyUsed || isPitchRound}
        onClick={onFiftyFifty}
      >
        50/50{fiftyFiftyUsed ? " (used)" : ""}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || guessTwiceUsed}
        onClick={onGuessTwice}
      >
        Guess Twice{guessTwiceUsed ? " (used)" : ""}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || skipsUsed >= MAX_SKIPS}
        onClick={onSkip}
      >
        Skip ({skipsUsed}/{MAX_SKIPS})
      </Button>
    </div>
  )
}

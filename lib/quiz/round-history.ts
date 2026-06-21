export type QuizRoundOutcome = "correct" | "wrong" | "skip" | "timeout"

export type QuizRoundLifeline = "fiftyFifty" | "guessTwice" | "skip"

export type QuizRoundRecord = {
  roundNumber: number
  type: "ear" | "interval" | "pitch"
  outcome: QuizRoundOutcome
  correctAnswerLabel: string
  userAnswerLabel?: string
  lifelinesUsed: QuizRoundLifeline[]
}

export type QuizRoundFeedback = {
  outcome: QuizRoundOutcome
  correctAnswerLabel: string
  userAnswerLabel?: string
}

export const QUIZ_ROUND_GAP_MS = 2000

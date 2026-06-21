import { getIntervalLabel } from "@/lib/quiz/choices"
import type { QuizRound } from "@/lib/quiz/queue"
import { formatNoteLabel } from "@/lib/audio/pitch"

export function getQuizCorrectAnswerLabel(round: QuizRound): string {
  const question = round.question
  if (question.type === "ear") {
    return question.targetNote
  }
  if (question.type === "interval") {
    return getIntervalLabel(question.targetIntervalId)
  }
  return formatNoteLabel(question.targetNote)
}

export function getQuizRoundTypeLabel(type: QuizRound["type"]): string {
  switch (type) {
    case "ear":
      return "Ear"
    case "interval":
      return "Interval"
    case "pitch":
      return "Pitch"
  }
}

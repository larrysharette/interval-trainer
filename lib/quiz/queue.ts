import type { IntervalId } from "@/lib/audio/intervals"
import type { NoteName } from "@/lib/audio/notes"

export type QuizRoundType = "ear" | "interval" | "pitch"

export type EarQuizQuestion = {
  type: "ear"
  targetNote: NoteName
  choices: NoteName[]
}

export type IntervalQuizQuestion = {
  type: "interval"
  targetIntervalId: IntervalId
  choices: IntervalId[]
  root: NoteName
  first: NoteName
  second: NoteName
  secondOctave: number
}

export type PitchQuizQuestion = {
  type: "pitch"
  targetNote: NoteName
}

export type QuizQuestion =
  | EarQuizQuestion
  | IntervalQuizQuestion
  | PitchQuizQuestion

export type QuizRound = {
  type: QuizRoundType
  question: QuizQuestion
}

const ROUND_COUNTS: Record<QuizRoundType, number> = {
  ear: 10,
  interval: 10,
  pitch: 5,
}

function shuffleTypes(items: QuizRoundType[]): QuizRoundType[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function hasTripleStreak(sequence: QuizRoundType[]): boolean {
  for (let i = 2; i < sequence.length; i++) {
    if (
      sequence[i] === sequence[i - 1] &&
      sequence[i] === sequence[i - 2]
    ) {
      return true
    }
  }
  return false
}

function fixTripleStreak(sequence: QuizRoundType[]): QuizRoundType[] {
  const copy = [...sequence]
  for (let i = 2; i < copy.length; i++) {
    if (copy[i] === copy[i - 1] && copy[i] === copy[i - 2]) {
      for (let j = i + 1; j < copy.length; j++) {
        if (copy[j] !== copy[i]) {
          ;[copy[i], copy[j]] = [copy[j], copy[i]]
          break
        }
      }
    }
  }
  return copy
}

export function buildQuizQueue(): QuizRoundType[] {
  const pool: QuizRoundType[] = [
    ...Array.from({ length: ROUND_COUNTS.ear }, () => "ear" as const),
    ...Array.from({ length: ROUND_COUNTS.interval }, () => "interval" as const),
    ...Array.from({ length: ROUND_COUNTS.pitch }, () => "pitch" as const),
  ]

  for (let attempt = 0; attempt < 500; attempt++) {
    const candidate = shuffleTypes(pool)
    if (!hasTripleStreak(candidate) && validateQuizQueue(candidate)) {
      return candidate
    }
  }

  for (let attempt = 0; attempt < 500; attempt++) {
    const candidate = fixTripleStreak(shuffleTypes(pool))
    if (validateQuizQueue(candidate)) {
      return candidate
    }
  }

  throw new Error("Failed to build a valid quiz queue")
}

export const QUIZ_TOTAL_ROUNDS = 25

export function validateQuizQueue(sequence: QuizRoundType[]): boolean {
  if (sequence.length !== QUIZ_TOTAL_ROUNDS) return false

  const counts = { ear: 0, interval: 0, pitch: 0 }
  for (const type of sequence) counts[type]++

  if (
    counts.ear !== ROUND_COUNTS.ear ||
    counts.interval !== ROUND_COUNTS.interval ||
    counts.pitch !== ROUND_COUNTS.pitch
  ) {
    return false
  }

  for (let i = 2; i < sequence.length; i++) {
    if (
      sequence[i] === sequence[i - 1] &&
      sequence[i] === sequence[i - 2]
    ) {
      return false
    }
  }

  return true
}

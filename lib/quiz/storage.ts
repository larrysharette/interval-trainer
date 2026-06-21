import { computeQuizScore } from "@/lib/quiz/scoring"

export type QuizResult = {
  id: string
  date: string
  timestamp: number
  numberCorrect: number
  numberWrong: number
  numberLifeLinesUsed: number
  numberSkipsUsed: number
  overallGrade: number
}

const STORAGE_KEY = "interval-trainer-quiz-history"
const MAX_ENTRIES = 100

function isQuizResult(value: unknown): value is QuizResult {
  if (!value || typeof value !== "object") return false
  const record = value as Record<string, unknown>
  return (
    typeof record.id === "string" &&
    typeof record.date === "string" &&
    typeof record.timestamp === "number" &&
    typeof record.numberCorrect === "number" &&
    typeof record.numberWrong === "number" &&
    typeof record.numberLifeLinesUsed === "number" &&
    typeof record.numberSkipsUsed === "number" &&
    typeof record.overallGrade === "number"
  )
}

export function getQuizHistory(): QuizResult[] {
  if (typeof window === "undefined") return []

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed.filter(isQuizResult).sort((a, b) => b.timestamp - a.timestamp)
  } catch {
    return []
  }
}

export function saveQuizResult(
  input: Omit<QuizResult, "id" | "date" | "timestamp" | "overallGrade"> & {
    overallGrade?: number
  }
): QuizResult {
  const now = new Date()
  const overallGrade =
    input.overallGrade ??
    computeQuizScore({
      numberCorrect: input.numberCorrect,
      numberWrong: input.numberWrong,
      numberSkipsUsed: input.numberSkipsUsed,
    })

  const result: QuizResult = {
    id: crypto.randomUUID(),
    date: now.toISOString().slice(0, 10),
    timestamp: now.getTime(),
    numberCorrect: input.numberCorrect,
    numberWrong: input.numberWrong,
    numberLifeLinesUsed: input.numberLifeLinesUsed,
    numberSkipsUsed: input.numberSkipsUsed,
    overallGrade,
  }

  const history = getQuizHistory()
  history.unshift(result)
  const trimmed = history.slice(0, MAX_ENTRIES)

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  } catch {
    // ignore quota errors
  }

  return result
}

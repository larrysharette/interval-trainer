import { computeLetterGrade } from "@/lib/grading/shared"

export const POINTS_PER_ROUND = 4
export const QUIZ_MAX_SCORE = 100

export type QuizScoreInput = {
  numberCorrect: number
  numberWrong: number
  numberSkipsUsed: number
}

export function computeQuizScore({
  numberCorrect,
  numberWrong,
  numberSkipsUsed,
}: QuizScoreInput): number {
  const raw =
    numberCorrect * POINTS_PER_ROUND -
    numberWrong * POINTS_PER_ROUND -
    numberSkipsUsed * (POINTS_PER_ROUND / 4)

  return Math.max(0, Math.min(QUIZ_MAX_SCORE, Math.round(raw)))
}

export function computeQuizLetterGrade(score: number): ReturnType<typeof computeLetterGrade> {
  return computeLetterGrade(score, score > 0)
}

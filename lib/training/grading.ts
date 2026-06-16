import {
  computeLetterGrade,
  computeSpeedScore,
  type LetterGrade,
} from "@/lib/grading/shared"
import { MAX_SEMITONE_DISTANCE } from "@/lib/training/distance"

export type WrongGuessRecord = {
  distance: number
}

export type TrainingRoundGradeInput = {
  wrongGuesses: WrongGuessRecord[]
  reactionTimeMs: number
  isCorrect?: boolean
}

export type TrainingRoundGrade = {
  reactionTimeMs: number
  wrongGuessCount: number
  avgGuessDistance: number
  accuracyScore: number
  speedScore: number
  compositeScore: number
  letterGrade: LetterGrade
}

export type TrainingOverallGrade = {
  compositeScore: number
  letterGrade: LetterGrade
  roundCount: number
}

export const RECENCY_DECAY = 0.85

const ACCURACY_WEIGHT = 0.65
const SPEED_WEIGHT = 0.35

function computeAccuracyScore(
  wrongGuesses: WrongGuessRecord[],
  maxDistance: number
): number {
  if (wrongGuesses.length === 0) return 100

  const avgNormalizedDistance =
    wrongGuesses.reduce(
      (sum, guess) => sum + guess.distance / maxDistance,
      0
    ) / wrongGuesses.length

  return Math.round(100 * (1 - avgNormalizedDistance))
}

export function computeTrainingRoundGrade({
  wrongGuesses,
  reactionTimeMs,
  isCorrect = true,
  maxDistance = MAX_SEMITONE_DISTANCE,
}: TrainingRoundGradeInput & { maxDistance?: number }): TrainingRoundGrade {
  const accuracyScore = computeAccuracyScore(wrongGuesses, maxDistance)
  const speedScore = computeSpeedScore(reactionTimeMs)
  const compositeScore = Math.round(
    accuracyScore * ACCURACY_WEIGHT + speedScore * SPEED_WEIGHT
  )
  const avgGuessDistance =
    wrongGuesses.length === 0
      ? 0
      : wrongGuesses.reduce((sum, guess) => sum + guess.distance, 0) /
        wrongGuesses.length

  return {
    reactionTimeMs,
    wrongGuessCount: wrongGuesses.length,
    avgGuessDistance,
    accuracyScore,
    speedScore,
    compositeScore,
    letterGrade: computeLetterGrade(compositeScore, isCorrect),
  }
}

export function computeWeightedOverallGrade(
  rounds: TrainingRoundGrade[],
  decay = RECENCY_DECAY
): TrainingOverallGrade | null {
  if (rounds.length === 0) return null

  let weightedSum = 0
  let weightTotal = 0

  for (let i = 0; i < rounds.length; i++) {
    const weight = Math.pow(decay, rounds.length - 1 - i)
    weightedSum += rounds[i].compositeScore * weight
    weightTotal += weight
  }

  const compositeScore = Math.round(weightedSum / weightTotal)

  return {
    compositeScore,
    letterGrade: computeLetterGrade(compositeScore, true),
    roundCount: rounds.length,
  }
}

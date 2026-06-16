import { MAX_SEMITONE_DISTANCE } from "@/lib/training/distance"
import type { TrainingRoundGrade } from "@/lib/training/grading"

export type RoundDataPoint = {
  round: number
  roundAccuracy: number
  trendAccuracy: number
  letterGrade: TrainingRoundGrade["letterGrade"]
}

export type GuessContribution = {
  isCorrect: boolean
  distance: number
}

export function computeDistanceWeightedAccuracy(
  contributions: GuessContribution[],
  maxDistance = MAX_SEMITONE_DISTANCE
): number {
  if (contributions.length === 0) return 0

  const total = contributions.reduce((sum, guess) => {
    const contribution = guess.isCorrect
      ? 1
      : 1 - guess.distance / maxDistance
    return sum + contribution
  }, 0)

  return (total / contributions.length) * 100
}

export function computeAvgRoundAccuracy(
  roundsHistory: TrainingRoundGrade[]
): number {
  if (roundsHistory.length === 0) return 0
  const sum = roundsHistory.reduce(
    (acc, round) => acc + round.compositeScore,
    0
  )
  return sum / roundsHistory.length
}

export function computeRecentAvgRoundAccuracy(
  roundsHistory: TrainingRoundGrade[],
  n = 5
): number | null {
  if (roundsHistory.length === 0) return null
  const recent = roundsHistory.slice(-n)
  return computeAvgRoundAccuracy(recent)
}

export function computeLinearTrend(values: number[]): number[] {
  const n = values.length
  if (n === 0) return []
  if (n === 1) return [values[0]]

  let sumX = 0
  let sumY = 0
  let sumXY = 0
  let sumXX = 0

  for (let i = 0; i < n; i++) {
    sumX += i
    sumY += values[i]
    sumXY += i * values[i]
    sumXX += i * i
  }

  const denominator = n * sumXX - sumX * sumX
  const slope =
    denominator === 0 ? 0 : (n * sumXY - sumX * sumY) / denominator
  const intercept = (sumY - slope * sumX) / n

  return values.map((_, i) => slope * i + intercept)
}

export function getLastNRounds(
  roundsHistory: TrainingRoundGrade[],
  n = 25
): RoundDataPoint[] {
  const start = Math.max(0, roundsHistory.length - n)
  const slice = roundsHistory.slice(start)
  const accuracies = slice.map((round) => round.compositeScore)
  const trend = computeLinearTrend(accuracies)

  return slice.map((round, index) => ({
    round: start + index + 1,
    roundAccuracy: round.compositeScore,
    trendAccuracy: Math.round(trend[index] * 10) / 10,
    letterGrade: round.letterGrade,
  }))
}

export function buildChartData(
  roundsHistory: TrainingRoundGrade[],
  maxRounds = 25
): RoundDataPoint[] {
  return getLastNRounds(roundsHistory, maxRounds)
}

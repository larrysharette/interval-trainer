export type RoundDataPoint = {
  round: number
  wrongGuesses: number
}

export function computeAccuracy(totalCorrect: number, totalWrong: number): number {
  const total = totalCorrect + totalWrong
  if (total === 0) return 0
  return (totalCorrect / total) * 100
}

export function computeAvgWrongPerRound(roundsHistory: number[]): number {
  if (roundsHistory.length === 0) return 0
  const sum = roundsHistory.reduce((acc, value) => acc + value, 0)
  return sum / roundsHistory.length
}

export function computeRecentAvgWrongPerRound(
  roundsHistory: number[],
  n = 5
): number | null {
  if (roundsHistory.length === 0) return null
  const recent = roundsHistory.slice(-n)
  return computeAvgWrongPerRound(recent)
}

export function getLastNRounds(
  roundsHistory: number[],
  n = 25
): RoundDataPoint[] {
  const start = Math.max(0, roundsHistory.length - n)
  return roundsHistory.slice(start).map((wrongGuesses, index) => ({
    round: start + index + 1,
    wrongGuesses,
  }))
}

export function buildChartData(
  roundsHistory: number[],
  maxRounds = 25
): RoundDataPoint[] {
  return getLastNRounds(roundsHistory, maxRounds)
}

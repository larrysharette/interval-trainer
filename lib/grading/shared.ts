export type LetterGrade = "A" | "B" | "C" | "D" | "F"

export const SPEED_FULL_MS = 1500
export const SPEED_ZERO_MS = 8000

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function computeSpeedScore(reactionTimeMs: number | null): number {
  if (reactionTimeMs === null) return 0
  if (reactionTimeMs <= SPEED_FULL_MS) return 100

  const range = SPEED_ZERO_MS - SPEED_FULL_MS
  const over = reactionTimeMs - SPEED_FULL_MS
  return clamp(100 * (1 - over / range), 0, 100)
}

export function computeLetterGrade(
  compositeScore: number,
  hitTarget: boolean
): LetterGrade {
  if (!hitTarget) return "F"
  if (compositeScore >= 90) return "A"
  if (compositeScore >= 75) return "B"
  if (compositeScore >= 60) return "C"
  if (compositeScore >= 45) return "D"
  return "F"
}

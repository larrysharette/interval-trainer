import {
  clamp,
  computeLetterGrade,
  computeSpeedScore,
  type LetterGrade,
} from "@/lib/grading/shared"

export type { LetterGrade } from "@/lib/grading/shared"

export type SustainSample = {
  timestamp: number
  cents: number
}

export type SingGradeInput = {
  reactionTimeMs: number | null
  sustainSamples: SustainSample[]
  inZoneCents?: number
}

export type SingGrade = {
  reactionTimeMs: number | null
  sustainDurationMs: number
  avgCentsError: number
  inZonePercent: number
  compositeScore: number
  letterGrade: LetterGrade
}

const SUSTAIN_FULL_MS = 5000
const DEFAULT_IN_ZONE_CENTS = 10

function computeSustainDurationMs(samples: SustainSample[]): number {
  if (samples.length === 0) return 0
  if (samples.length === 1) return 0

  return samples[samples.length - 1].timestamp - samples[0].timestamp
}

function computeAvgCentsError(samples: SustainSample[]): number {
  if (samples.length === 0) return 0

  const total = samples.reduce((sum, sample) => sum + Math.abs(sample.cents), 0)
  return total / samples.length
}

function computeInZonePercent(
  samples: SustainSample[],
  inZoneCents: number
): number {
  if (samples.length === 0) return 0

  const inZone = samples.filter(
    (sample) => Math.abs(sample.cents) <= inZoneCents
  ).length

  return (inZone / samples.length) * 100
}

function computeSustainScore(sustainDurationMs: number): number {
  return clamp((sustainDurationMs / SUSTAIN_FULL_MS) * 100, 0, 100)
}

function computeAccuracyScore(inZonePercent: number): number {
  return clamp(inZonePercent, 0, 100)
}

export function computeSingGrade({
  reactionTimeMs,
  sustainSamples,
  inZoneCents = DEFAULT_IN_ZONE_CENTS,
}: SingGradeInput): SingGrade {
  const sustainDurationMs = computeSustainDurationMs(sustainSamples)
  const avgCentsError = computeAvgCentsError(sustainSamples)
  const inZonePercent = computeInZonePercent(sustainSamples, inZoneCents)

  const speedScore = computeSpeedScore(reactionTimeMs)
  const sustainScore = computeSustainScore(sustainDurationMs)
  const accuracyScore = computeAccuracyScore(inZonePercent)

  const compositeScore = Math.round(
    speedScore * 0.3 + sustainScore * 0.35 + accuracyScore * 0.35
  )

  const letterGrade = computeLetterGrade(
    compositeScore,
    reactionTimeMs !== null
  )

  return {
    reactionTimeMs,
    sustainDurationMs,
    avgCentsError,
    inZonePercent,
    compositeScore,
    letterGrade,
  }
}

export function formatReactionTime(ms: number | null): string {
  if (ms === null) return "Never hit"
  if (ms < 1000) return `${(ms / 1000).toFixed(1)}s`
  return `${(ms / 1000).toFixed(1)}s`
}

export function formatSustainDuration(ms: number): string {
  if (ms <= 0) return "0.0s"
  return `${(ms / 1000).toFixed(1)}s`
}

import { INTERVALS } from "@/lib/audio/intervals"
import { NOTES, type NoteName } from "@/lib/audio/notes"
import type { GuessDirection } from "@/lib/training/distance"

function signedSemitoneDiff(a: number, b: number): number {
  let diff = a - b
  if (diff > 6) diff -= 12
  if (diff < -6) diff += 12
  return diff
}

export type PitchHint = {
  direction: GuessDirection
  intervalLabel: string
  semitones: number
}

export function getPitchHint(
  target: NoteName,
  detected: NoteName | null
): PitchHint | null {
  if (!detected || detected === target) return null

  const diff = signedSemitoneDiff(
    NOTES.indexOf(detected),
    NOTES.indexOf(target)
  )

  if (diff === 0) return null

  const direction: GuessDirection = diff > 0 ? "higher" : "lower"
  const semitones = Math.abs(diff)

  const interval = INTERVALS.find((item) => item.semitones === semitones)
  const intervalLabel = interval?.label.toLowerCase() ?? `${semitones} semitones`

  return { direction, intervalLabel, semitones }
}

export function formatPitchHintText(hint: PitchHint): string {
  const dir = hint.direction === "higher" ? "Higher" : "Lower"
  return `${dir} by a ${hint.intervalLabel}`
}

export function formatPitchHintOffset(hint: PitchHint): string {
  return `Off a ${hint.intervalLabel}`
}

export function formatPitchHintDirection(hint: PitchHint): string {
  return hint.direction === "higher" ? "Go Higher" : "Go Lower"
}

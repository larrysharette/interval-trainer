import { getIntervalById, type IntervalId } from "@/lib/audio/intervals"
import { NOTES, type NoteName } from "@/lib/audio/notes"

export const MAX_SEMITONE_DISTANCE = 6
export const MAX_INTERVAL_SEMITONE_DISTANCE = 12

export type GuessDirection = "higher" | "lower"

export function semitoneDistance(a: number, b: number): number {
  const diff = Math.abs(a - b) % 12
  return Math.min(diff, 12 - diff)
}

export function noteDistance(guess: NoteName, target: NoteName): number {
  return semitoneDistance(NOTES.indexOf(guess), NOTES.indexOf(target))
}

export function intervalDistance(
  guess: IntervalId,
  target: IntervalId
): number {
  const guessSemitones = getIntervalById(guess).semitones
  const targetSemitones = getIntervalById(target).semitones
  return Math.abs(guessSemitones - targetSemitones)
}

function signedSemitoneDiff(a: number, b: number): number {
  let diff = a - b
  if (diff > 6) diff -= 12
  if (diff < -6) diff += 12
  return diff
}

export function getNoteDirection(
  guess: NoteName,
  target: NoteName
): GuessDirection {
  const diff = signedSemitoneDiff(
    NOTES.indexOf(guess),
    NOTES.indexOf(target)
  )
  return diff > 0 ? "higher" : "lower"
}

/** Direction relative to a root-ordered grid (left = lower, right = higher). */
export function getNoteDirectionFromRoot(
  guess: NoteName,
  target: NoteName,
  root: NoteName
): GuessDirection {
  const rootIndex = NOTES.indexOf(root)
  const guessOffset = (NOTES.indexOf(guess) - rootIndex + 12) % 12
  const targetOffset = (NOTES.indexOf(target) - rootIndex + 12) % 12
  return guessOffset > targetOffset ? "higher" : "lower"
}

export function getIntervalDirection(
  guess: IntervalId,
  target: IntervalId
): GuessDirection {
  const guessSemitones = getIntervalById(guess).semitones
  const targetSemitones = getIntervalById(target).semitones
  return guessSemitones > targetSemitones ? "higher" : "lower"
}

import { noteToMidi, type NoteName, NOTES } from "./notes"

export const INTERVALS = [
  { id: "unison", label: "Unison", semitones: 0 },
  { id: "minor-2nd", label: "Minor 2nd", semitones: 1 },
  { id: "major-2nd", label: "Major 2nd", semitones: 2 },
  { id: "minor-3rd", label: "Minor 3rd", semitones: 3 },
  { id: "major-3rd", label: "Major 3rd", semitones: 4 },
  { id: "perfect-4th", label: "Perfect 4th", semitones: 5 },
  { id: "tritone", label: "Tritone", semitones: 6 },
  { id: "perfect-5th", label: "Perfect 5th", semitones: 7 },
  { id: "minor-6th", label: "Minor 6th", semitones: 8 },
  { id: "major-6th", label: "Major 6th", semitones: 9 },
  { id: "minor-7th", label: "Minor 7th", semitones: 10 },
  { id: "major-7th", label: "Major 7th", semitones: 11 },
  { id: "octave", label: "Octave", semitones: 12 },
] as const

export type IntervalId = (typeof INTERVALS)[number]["id"]

export function getIntervalById(id: IntervalId) {
  const interval = INTERVALS.find((item) => item.id === id)
  if (!interval) {
    throw new Error(`Unknown interval: ${id}`)
  }
  return interval
}

export function randomInterval(): IntervalId {
  return INTERVALS[Math.floor(Math.random() * INTERVALS.length)].id
}

export function semitonesToNote(root: NoteName, semitones: number): NoteName {
  const rootIndex = NOTES.indexOf(root)
  const noteIndex = (rootIndex + semitones) % 12
  return NOTES[noteIndex]
}

export function buildInterval(
  root: NoteName,
  intervalId: IntervalId,
  octave: number
): { first: NoteName; second: NoteName; secondOctave: number } {
  const interval = getIntervalById(intervalId)
  const second = semitonesToNote(root, interval.semitones)

  if (interval.semitones === 0) {
    return { first: root, second, secondOctave: octave }
  }

  if (interval.semitones === 12) {
    return { first: root, second, secondOctave: octave + 1 }
  }

  const rootMidi = noteToMidi(root, octave)
  const secondMidiSameOctave = noteToMidi(second, octave)
  const secondOctave =
    secondMidiSameOctave <= rootMidi ? octave + 1 : octave

  return {
    first: root,
    second,
    secondOctave,
  }
}

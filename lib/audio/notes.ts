export const NOTES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const

export type NoteName = (typeof NOTES)[number]

export const DEFAULT_ROOT_NOTE: NoteName = "C"

export const DEFAULT_OCTAVE = 4

/** Chromatic notes ascending from root through the octave (root first). */
export function notesAscendingFromRoot(root: NoteName): NoteName[] {
  const rootIndex = NOTES.indexOf(root)
  return NOTES.map((_, offset) => NOTES[(rootIndex + offset) % 12])
}

export function noteToMidi(note: NoteName, octave: number): number {
  const index = NOTES.indexOf(note)
  return (octave + 1) * 12 + index
}

export function noteToFrequency(note: NoteName, octave: number): number {
  const midi = noteToMidi(note, octave)
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export function randomNote(): NoteName {
  return NOTES[Math.floor(Math.random() * NOTES.length)]
}

export function randomNoteExcluding(exclude: NoteName): NoteName {
  const candidates = NOTES.filter((note) => note !== exclude)
  return candidates[Math.floor(Math.random() * candidates.length)]
}

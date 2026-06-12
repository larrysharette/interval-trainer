import { NOTES, type NoteName } from "./notes"

export const REFERENCE_PITCH = 440

export type DetectedNote = {
  note: NoteName
  octave: number
  cents: number
  midi: number
}

export function frequencyToMidi(frequency: number): number {
  if (frequency <= 0) return 0
  return 12 * Math.log2(frequency / REFERENCE_PITCH) + 69
}

export function midiToNoteName(midi: number): DetectedNote {
  const roundedMidi = Math.round(midi)
  const noteIndex = ((roundedMidi % 12) + 12) % 12
  const octave = Math.floor(roundedMidi / 12) - 1
  const cents = (midi - roundedMidi) * 100

  return {
    note: NOTES[noteIndex],
    octave,
    cents,
    midi,
  }
}

export function frequencyToNote(frequency: number): DetectedNote | null {
  if (frequency <= 0) return null
  return midiToNoteName(frequencyToMidi(frequency))
}

export function centsFromTarget(
  frequency: number,
  targetFrequency: number
): number {
  if (frequency <= 0 || targetFrequency <= 0) return 0
  return 1200 * Math.log2(frequency / targetFrequency)
}

/** Cents relative to a target pitch class — octave is ignored. */
export function centsFromTargetNote(
  frequency: number,
  targetNote: NoteName
): number {
  const detected = frequencyToNote(frequency)
  if (!detected) return 0

  const detectedClass = NOTES.indexOf(detected.note)
  const targetClass = NOTES.indexOf(targetNote)
  let semitones = detectedClass - targetClass
  if (semitones > 6) semitones -= 12
  if (semitones < -6) semitones += 12

  return semitones * 100 + detected.cents
}

export function centsFromTargetPitchClass(
  frequency: number,
  targetFrequency: number
): number {
  const target = frequencyToNote(targetFrequency)
  if (!target) return 0
  return centsFromTargetNote(frequency, target.note)
}

export function clampCents(cents: number, max = 50): number {
  return Math.max(-max, Math.min(max, cents))
}

export type PitchSample = {
  frequency: number
  timestamp: number
}

export function medianFrequency(samples: PitchSample[]): number | null {
  if (samples.length === 0) return null

  const frequencies = samples
    .map((sample) => sample.frequency)
    .filter((frequency) => frequency > 0)
    .sort((a, b) => a - b)

  if (frequencies.length === 0) return null

  const mid = Math.floor(frequencies.length / 2)
  if (frequencies.length % 2 === 0) {
    return (frequencies[mid - 1] + frequencies[mid]) / 2
  }
  return frequencies[mid]
}

export function isStablePitchClass(
  frequency: number,
  toleranceCents: number
): boolean {
  const note = frequencyToNote(frequency)
  if (!note || frequency <= 0) return false
  return Math.abs(note.cents) <= toleranceCents
}

export function isOnTargetPitchClass(
  frequency: number,
  targetNote: NoteName,
  toleranceCents: number
): boolean {
  const note = frequencyToNote(frequency)
  if (!note || note.note !== targetNote) return false
  return Math.abs(note.cents) <= toleranceCents && frequency > 0
}

export function isPitchClassStable(
  history: PitchSample[],
  targetNote: NoteName,
  toleranceCents: number,
  holdMs: number
): boolean {
  if (history.length === 0) return false

  const now = history[history.length - 1].timestamp
  const stableSamples = history.filter((sample) => {
    const note = frequencyToNote(sample.frequency)
    if (!note || note.note !== targetNote) return false
    return Math.abs(note.cents) <= toleranceCents && sample.frequency > 0
  })

  if (stableSamples.length === 0) return false

  const earliest = stableSamples[0].timestamp
  return now - earliest >= holdMs
}

export function formatNoteLabel(note: NoteName, octave?: number): string {
  return octave === undefined ? note : `${note}${octave}`
}

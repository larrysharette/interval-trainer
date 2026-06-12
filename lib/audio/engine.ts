import { noteToFrequency, type NoteName } from "./notes"

let audioContext: AudioContext | null = null

export function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

export async function ensureAudioContext(): Promise<AudioContext> {
  const context = getAudioContext()
  if (context.state === "suspended") {
    await context.resume()
  }
  return context
}

function playTone(
  context: AudioContext,
  frequency: number,
  durationMs: number,
  startTime: number
) {
  const oscillator = context.createOscillator()
  const gainNode = context.createGain()

  oscillator.type = "sine"
  oscillator.frequency.setValueAtTime(frequency, startTime)

  const attack = 0.02
  const release = 0.05
  const sustainLevel = 0.25
  const endTime = startTime + durationMs / 1000

  gainNode.gain.setValueAtTime(0, startTime)
  gainNode.gain.linearRampToValueAtTime(sustainLevel, startTime + attack)
  gainNode.gain.setValueAtTime(sustainLevel, endTime - release)
  gainNode.gain.linearRampToValueAtTime(0, endTime)

  oscillator.connect(gainNode)
  gainNode.connect(context.destination)

  oscillator.start(startTime)
  oscillator.stop(endTime)
}

let sustainedOscillator: OscillatorNode | null = null
let sustainedGain: GainNode | null = null

export function stopSustainedNote() {
  if (!sustainedOscillator || !sustainedGain || !audioContext) {
    sustainedOscillator = null
    sustainedGain = null
    return
  }

  const context = audioContext
  const oscillator = sustainedOscillator
  const gainNode = sustainedGain
  sustainedOscillator = null
  sustainedGain = null

  const now = context.currentTime
  gainNode.gain.cancelScheduledValues(now)
  gainNode.gain.setValueAtTime(gainNode.gain.value, now)
  gainNode.gain.linearRampToValueAtTime(0, now + 0.05)
  oscillator.stop(now + 0.06)
}

export async function startSustainedNote(note: NoteName, octave: number) {
  stopSustainedNote()
  const context = await ensureAudioContext()
  const oscillator = context.createOscillator()
  const gainNode = context.createGain()

  oscillator.type = "sine"
  oscillator.frequency.setValueAtTime(
    noteToFrequency(note, octave),
    context.currentTime
  )

  gainNode.gain.setValueAtTime(0, context.currentTime)
  gainNode.gain.linearRampToValueAtTime(0.25, context.currentTime + 0.05)

  oscillator.connect(gainNode)
  gainNode.connect(context.destination)
  oscillator.start()

  sustainedOscillator = oscillator
  sustainedGain = gainNode
}

export async function playNote(
  note: NoteName,
  octave: number,
  durationMs = 600
) {
  const context = await ensureAudioContext()
  const frequency = noteToFrequency(note, octave)
  playTone(context, frequency, durationMs, context.currentTime)
}

export async function playMelodicInterval(
  first: NoteName,
  second: NoteName,
  octave: number,
  secondOctave = octave,
  noteDurationMs = 600,
  gapMs = 400
) {
  const context = await ensureAudioContext()
  const now = context.currentTime
  const gapSeconds = gapMs / 1000

  playTone(
    context,
    noteToFrequency(first, octave),
    noteDurationMs,
    now
  )
  playTone(
    context,
    noteToFrequency(second, secondOctave),
    noteDurationMs,
    now + noteDurationMs / 1000 + gapSeconds
  )
}

export async function playHarmonicInterval(
  first: NoteName,
  second: NoteName,
  octave: number,
  secondOctave = octave,
  durationMs = 800
) {
  const context = await ensureAudioContext()
  const now = context.currentTime

  playTone(context, noteToFrequency(first, octave), durationMs, now)
  playTone(context, noteToFrequency(second, secondOctave), durationMs, now)
}

export async function playNotePreview(note: NoteName, octave: number) {
  await playNote(note, octave, 400)
}

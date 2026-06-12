"use client"

import { useCallback } from "react"

import {
  playHarmonicInterval,
  playMelodicInterval,
  playNote,
  playNotePreview,
  ensureAudioContext,
  startSustainedNote,
  stopSustainedNote,
} from "@/lib/audio/engine"
import type { NoteName } from "@/lib/audio/notes"

export function useAudioPlayer() {
  const warmup = useCallback(async () => {
    await ensureAudioContext()
  }, [])

  const playSingleNote = useCallback(
    async (note: NoteName, octave: number, durationMs?: number) => {
      await warmup()
      await playNote(note, octave, durationMs)
    },
    [warmup]
  )

  const playContinuousNote = useCallback(
    async (note: NoteName, octave: number) => {
      await warmup()
      await startSustainedNote(note, octave)
    },
    [warmup]
  )

  const stopContinuousNote = useCallback(() => {
    stopSustainedNote()
  }, [])

  const previewNote = useCallback(
    async (note: NoteName, octave: number) => {
      await warmup()
      await playNotePreview(note, octave)
    },
    [warmup]
  )

  const playMelodic = useCallback(
    async (
      first: NoteName,
      second: NoteName,
      octave: number,
      secondOctave?: number
    ) => {
      await warmup()
      await playMelodicInterval(first, second, octave, secondOctave)
    },
    [warmup]
  )

  const playHarmonic = useCallback(
    async (
      first: NoteName,
      second: NoteName,
      octave: number,
      secondOctave?: number
    ) => {
      await warmup()
      await playHarmonicInterval(first, second, octave, secondOctave)
    },
    [warmup]
  )

  return {
    playSingleNote,
    playContinuousNote,
    stopContinuousNote,
    previewNote,
    playMelodic,
    playHarmonic,
  }
}

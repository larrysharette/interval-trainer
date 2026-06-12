"use client"

import { useEffect, useRef, useState } from "react"

import { usePitchDetector } from "@/hooks/use-pitch-detector"
import {
  DEFAULT_SING_HOLD_SECONDS,
  SING_TOLERANCE_CENTS,
  type SingHoldSeconds,
} from "@/lib/audio/pitch-config"
import {
  clampCents,
  frequencyToNote,
  isStablePitchClass,
} from "@/lib/audio/pitch"
import type { NoteName } from "@/lib/audio/notes"

type UseSingAnswerOptions = {
  enabled: boolean
  deviceId?: string | null
  toleranceCents?: number
  holdSeconds?: SingHoldSeconds
  onSubmit: (note: NoteName) => void
}

export function useSingAnswer({
  enabled,
  deviceId = null,
  toleranceCents = SING_TOLERANCE_CENTS,
  holdSeconds = DEFAULT_SING_HOLD_SECONDS,
  onSubmit,
}: UseSingAnswerOptions) {
  const heldNoteRef = useRef<NoteName | null>(null)
  const holdStartRef = useRef<number | null>(null)
  const [holdSecondsRemaining, setHoldSecondsRemaining] = useState<
    number | null
  >(null)
  const [isHoldingNote, setIsHoldingNote] = useState(false)
  const [lockedNote, setLockedNote] = useState<NoteName | null>(null)

  const { reading, detectedNote, confidence, isListening, error, restartMic } =
    usePitchDetector({
      enabled,
      deviceId,
    })

  const resetHold = () => {
    heldNoteRef.current = null
    holdStartRef.current = null
    setHoldSecondsRemaining(null)
    setIsHoldingNote(false)
  }

  useEffect(() => {
    resetHold()
    setLockedNote(null)
  }, [enabled])

  useEffect(() => {
    resetHold()
    setLockedNote(null)
  }, [holdSeconds])

  useEffect(() => {
    if (!enabled) {
      resetHold()
      return
    }

    if (!reading || reading.frequency <= 0 || !detectedNote) {
      resetHold()
      return
    }

    const now = Date.now()

    if (!isStablePitchClass(reading.frequency, toleranceCents)) {
      resetHold()
      return
    }

    const currentNote = detectedNote.note

    if (heldNoteRef.current !== currentNote) {
      heldNoteRef.current = currentNote
      holdStartRef.current = now
    }

    const holdMs = holdSeconds * 1000
    const elapsed = now - (holdStartRef.current ?? now)
    const remainingMs = holdMs - elapsed
    const remainingSeconds = Math.max(0, Math.ceil(remainingMs / 1000))

    setIsHoldingNote(true)
    setHoldSecondsRemaining(remainingSeconds)

    if (elapsed >= holdMs) {
      onSubmit(currentNote)
      setLockedNote(currentNote)
      resetHold()
      return
    }
  }, [
    reading,
    detectedNote,
    enabled,
    toleranceCents,
    holdSeconds,
    onSubmit,
  ])

  const cents = detectedNote ? clampCents(detectedNote.cents) : 0

  return {
    reading,
    detectedNote,
    cents,
    confidence,
    isListening,
    error,
    lockedNote,
    isHoldingNote,
    holdSecondsRemaining,
    restartMic,
  }
}

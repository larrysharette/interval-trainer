"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import {
  centsFromTargetNote,
  isOnTargetPitchClass,
  type DetectedNote,
} from "@/lib/audio/pitch"
import {
  RMS_SILENCE_THRESHOLD,
  SING_CONFIDENCE_THRESHOLD,
  SING_HOLD_MS,
  SING_SILENCE_RESET_MS,
  SING_TOLERANCE_CENTS,
} from "@/lib/audio/pitch-config"
import type { NoteName } from "@/lib/audio/notes"
import {
  computeSingGrade,
  type SingGrade,
  type SustainSample,
} from "@/lib/playground/grading"

export type HoldLockPhase = "idle" | "holding" | "confirm" | "completed"

export type LockedReading = {
  frequency: number
  detectedNote: DetectedNote
  confidence: number
  rms: number
  timestamp: number
}

type UseSingHoldLockOptions = {
  enabled: boolean
  targetNote?: NoteName | null
  frequency: number | null
  detectedNote: DetectedNote | null
  confidence: number
  rms: number
  hasActiveSound?: boolean
  toleranceCents?: number
}

function hasSound(rms: number): boolean {
  return rms >= RMS_SILENCE_THRESHOLD
}

function resetHoldProgress(
  holdStartRef: { current: number | null },
  silenceStartRef: { current: number | null },
  confidenceLatchedRef: { current: boolean },
  setHoldProgress: (value: number) => void,
  setPhase: (phase: HoldLockPhase) => void
) {
  holdStartRef.current = null
  silenceStartRef.current = null
  confidenceLatchedRef.current = false
  setHoldProgress(0)
  setPhase("idle")
}

export function useSingHoldLock({
  enabled,
  targetNote = null,
  frequency,
  detectedNote,
  confidence,
  rms,
  hasActiveSound = false,
  toleranceCents = SING_TOLERANCE_CENTS,
}: UseSingHoldLockOptions) {
  const [phase, setPhase] = useState<HoldLockPhase>("idle")
  const [holdProgress, setHoldProgress] = useState(0)
  const [lockedReading, setLockedReading] = useState<LockedReading | null>(
    null
  )
  const [grade, setGrade] = useState<SingGrade | null>(null)
  const [isOnTarget, setIsOnTarget] = useState(false)

  const confidenceLatchedRef = useRef(false)
  const holdStartRef = useRef<number | null>(null)
  const silenceStartRef = useRef<number | null>(null)
  const attemptStartRef = useRef<number | null>(null)
  const firstHitRef = useRef<number | null>(null)
  const sustainSamplesRef = useRef<SustainSample[]>([])
  const latestReadingRef = useRef<LockedReading | null>(null)

  const resetAttempt = useCallback(() => {
    confidenceLatchedRef.current = false
    holdStartRef.current = null
    silenceStartRef.current = null
    attemptStartRef.current = enabled ? Date.now() : null
    firstHitRef.current = null
    sustainSamplesRef.current = []
    latestReadingRef.current = null
    setHoldProgress(0)
    setLockedReading(null)
    setGrade(null)
    setIsOnTarget(false)
    setPhase("idle")
  }, [enabled])

  useEffect(() => {
    resetAttempt()
  }, [enabled, targetNote, resetAttempt])

  useEffect(() => {
    if (!enabled || phase === "completed" || phase === "confirm") {
      return
    }

    const tick = () => {
      if (
        !confidenceLatchedRef.current ||
        holdStartRef.current === null ||
        !hasActiveSound
      ) {
        return
      }

      const now = Date.now()
      const elapsed = now - holdStartRef.current
      const progress = Math.min(1, elapsed / SING_HOLD_MS)
      setHoldProgress(progress)

      if (elapsed >= SING_HOLD_MS && latestReadingRef.current) {
        setLockedReading(latestReadingRef.current)
        setPhase("confirm")
      }
    }

    const intervalId = window.setInterval(tick, 50)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [enabled, phase, hasActiveSound])

  useEffect(() => {
    if (!enabled || phase === "completed" || phase === "confirm") {
      return
    }

    const now = Date.now()

    if (!hasActiveSound || !hasSound(rms)) {
      if (holdStartRef.current !== null || confidenceLatchedRef.current) {
        if (silenceStartRef.current === null) {
          silenceStartRef.current = now
        }

        const silenceDuration = now - silenceStartRef.current

        if (silenceDuration >= SING_SILENCE_RESET_MS) {
          resetHoldProgress(
            holdStartRef,
            silenceStartRef,
            confidenceLatchedRef,
            setHoldProgress,
            setPhase
          )
        }
      }

      setIsOnTarget(false)
      return
    }

    silenceStartRef.current = null

    if (
      !confidenceLatchedRef.current &&
      confidence >= SING_CONFIDENCE_THRESHOLD
    ) {
      confidenceLatchedRef.current = true
      setPhase("holding")
    }

    if (!confidenceLatchedRef.current) {
      return
    }

    const onTarget =
      targetNote !== null &&
      frequency !== null &&
      frequency > 0 &&
      isOnTargetPitchClass(frequency, targetNote, toleranceCents)

    setIsOnTarget(onTarget)

    if (onTarget && firstHitRef.current === null) {
      firstHitRef.current = now
    }

    if (
      onTarget &&
      frequency !== null &&
      targetNote !== null &&
      phase === "holding"
    ) {
      sustainSamplesRef.current.push({
        timestamp: now,
        cents: centsFromTargetNote(frequency, targetNote),
      })
    }

    if (frequency !== null && frequency > 0 && detectedNote) {
      latestReadingRef.current = {
        frequency,
        detectedNote,
        confidence,
        rms,
        timestamp: now,
      }
    }

    if (holdStartRef.current === null) {
      holdStartRef.current = now
    }
  }, [
    enabled,
    confidence,
    rms,
    frequency,
    detectedNote,
    targetNote,
    toleranceCents,
    phase,
    hasActiveSound,
  ])

  const confirmLockIn = useCallback(() => {
    if (!lockedReading) return

    const reactionTimeMs =
      firstHitRef.current !== null && attemptStartRef.current !== null
        ? firstHitRef.current - attemptStartRef.current
        : null

    const result = computeSingGrade({
      reactionTimeMs,
      sustainSamples: sustainSamplesRef.current,
    })

    setGrade(result)
    setPhase("completed")
  }, [lockedReading])

  const dismissConfirm = useCallback(() => {
    holdStartRef.current = null
    silenceStartRef.current = null
    confidenceLatchedRef.current = false
    setHoldProgress(0)
    setLockedReading(null)
    setPhase("idle")
  }, [])

  return {
    phase,
    holdProgress,
    isHolding:
      phase === "holding" &&
      confidenceLatchedRef.current &&
      hasActiveSound,
    lockedReading,
    lockedNote: lockedReading?.detectedNote.note ?? null,
    grade,
    isOnTarget,
    confirmLockIn,
    dismissConfirm,
    resetAttempt,
  }
}

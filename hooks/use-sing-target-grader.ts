"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import {
  centsFromTargetNote,
  isOnTargetPitchClass,
  type DetectedNote,
} from "@/lib/audio/pitch"
import { SING_TOLERANCE_CENTS } from "@/lib/audio/pitch-config"
import type { NoteName } from "@/lib/audio/notes"
import {
  computeSingGrade,
  type SingGrade,
  type SustainSample,
} from "@/lib/playground/grading"

export type GraderPhase = "idle" | "attempting" | "sustaining" | "completed"

const DROPOUT_TOLERANCE_MS = 400
const COMPLETION_DROPOUT_MS = 800

type UseSingTargetGraderOptions = {
  enabled: boolean
  targetNote: NoteName | null
  frequency: number | null
  detectedNote: DetectedNote | null
  toleranceCents?: number
}

export function useSingTargetGrader({
  enabled,
  targetNote,
  frequency,
  detectedNote,
  toleranceCents = SING_TOLERANCE_CENTS,
}: UseSingTargetGraderOptions) {
  const [phase, setPhase] = useState<GraderPhase>("idle")
  const [grade, setGrade] = useState<SingGrade | null>(null)
  const [liveSustainMs, setLiveSustainMs] = useState(0)
  const [isOnTarget, setIsOnTarget] = useState(false)

  const attemptStartRef = useRef<number | null>(null)
  const firstHitRef = useRef<number | null>(null)
  const sustainSamplesRef = useRef<SustainSample[]>([])
  const lastOnTargetRef = useRef<number | null>(null)
  const dropoutStartRef = useRef<number | null>(null)

  const finalizeAttempt = useCallback(() => {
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
    setLiveSustainMs(result.sustainDurationMs)
  }, [])

  const beginNewTarget = useCallback(() => {
    attemptStartRef.current = enabled && targetNote ? Date.now() : null
    firstHitRef.current = null
    sustainSamplesRef.current = []
    lastOnTargetRef.current = null
    dropoutStartRef.current = null
    setLiveSustainMs(0)
    setIsOnTarget(false)
    setPhase(enabled && targetNote ? "attempting" : "idle")
  }, [enabled, targetNote])

  const resetAttempt = useCallback(() => {
    beginNewTarget()
    setGrade(null)
  }, [beginNewTarget])

  useEffect(() => {
    if (enabled && targetNote && phase === "idle") {
      beginNewTarget()
    }
  }, [enabled, targetNote, phase, beginNewTarget])

  useEffect(() => {
    if (!enabled || !targetNote) {
      setPhase("idle")
      setIsOnTarget(false)
    }
  }, [enabled, targetNote])

  useEffect(() => {
    if (!enabled || !targetNote || phase === "completed" || phase === "idle") {
      return
    }

    const now = Date.now()
    const onTarget =
      frequency !== null &&
      frequency > 0 &&
      isOnTargetPitchClass(frequency, targetNote, toleranceCents)

    setIsOnTarget(onTarget)

    if (onTarget) {
      dropoutStartRef.current = null

      if (firstHitRef.current === null) {
        firstHitRef.current = now
        setPhase("sustaining")
      }

      const cents = centsFromTargetNote(frequency!, targetNote)
      sustainSamplesRef.current.push({ timestamp: now, cents })
      lastOnTargetRef.current = now

      if (
        sustainSamplesRef.current.length >= 2 &&
        attemptStartRef.current !== null
      ) {
        const duration =
          now - sustainSamplesRef.current[0].timestamp
        setLiveSustainMs(duration)
      }

      return
    }

    if (phase === "sustaining") {
      if (dropoutStartRef.current === null) {
        dropoutStartRef.current = now
      }

      const dropoutDuration = now - dropoutStartRef.current

      if (dropoutDuration >= COMPLETION_DROPOUT_MS) {
        finalizeAttempt()
        return
      }

      if (dropoutDuration <= DROPOUT_TOLERANCE_MS && lastOnTargetRef.current) {
        setLiveSustainMs(now - sustainSamplesRef.current[0].timestamp)
      }
    }
  }, [enabled, targetNote, frequency, phase, toleranceCents, finalizeAttempt])

  useEffect(() => {
    if (!enabled && phase === "sustaining") {
      finalizeAttempt()
    }
  }, [enabled, phase, finalizeAttempt])

  return {
    phase,
    grade,
    liveSustainMs,
    isOnTarget,
    resetAttempt,
    finalizeAttempt,
  }
}

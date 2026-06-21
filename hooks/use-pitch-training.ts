"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type { Difficulty } from "@/hooks/use-training-game"
import { NOTES, type NoteName } from "@/lib/audio/notes"
import {
  computeTrainingRoundGrade,
  computeWeightedOverallGrade,
  type TrainingOverallGrade,
  type TrainingRoundGrade,
} from "@/lib/training/grading"
import { createRecentExclusionPicker } from "@/lib/training/recent-exclusion"

export type PitchTrainingPhase = "idle" | "playing" | "correct"

export type PitchTrainingStats = {
  totalCorrect: number
  totalWrong: number
  roundsHistory: TrainingRoundGrade[]
  overallGrade: TrainingOverallGrade | null
}

const notePicker = createRecentExclusionPicker(NOTES, 3)

export function usePitchTraining() {
  const [targetNote, setTargetNote] = useState<NoteName | null>(null)
  const [phase, setPhase] = useState<PitchTrainingPhase>("idle")
  const [difficulty, setDifficulty] = useState<Difficulty>("easy")
  const [totalCorrect, setTotalCorrect] = useState(0)
  const [totalWrong, setTotalWrong] = useState(0)
  const [roundsHistory, setRoundsHistory] = useState<TrainingRoundGrade[]>([])
  const [lastRoundGrade, setLastRoundGrade] = useState<TrainingRoundGrade | null>(
    null
  )

  const roundStartMsRef = useRef<number>(Date.now())
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const startRound = useCallback(() => {
    const note = notePicker.pick()
    roundStartMsRef.current = Date.now()
    setTargetNote(note)
    setPhase("playing")
    setLastRoundGrade(null)
  }, [])

  const completeRound = useCallback(
    (success: boolean) => {
      const reactionTimeMs = Date.now() - roundStartMsRef.current
      const grade = computeTrainingRoundGrade({
        wrongGuesses: success ? [] : [{ distance: 6 }],
        reactionTimeMs,
        isCorrect: success,
      })

      setLastRoundGrade(grade)
      setRoundsHistory((prev) => [...prev, grade])

      if (success) {
        setTotalCorrect((prev) => prev + 1)
        setPhase("correct")
      } else {
        setTotalWrong((prev) => prev + 1)
        setPhase("correct")
      }

      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current)
      }

      advanceTimeoutRef.current = setTimeout(() => {
        startRound()
      }, 3000)
    },
    [startRound]
  )

  const handleSuccess = useCallback(() => {
    if (phase !== "playing") return
    completeRound(true)
  }, [phase, completeRound])

  const handleMiss = useCallback(() => {
    if (phase !== "playing") return
    completeRound(false)
  }, [phase, completeRound])

  const giveUp = useCallback(() => {
    if (phase !== "playing") return
    completeRound(false)
  }, [phase, completeRound])

  useEffect(() => {
    startRound()
    return () => {
      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current)
      }
    }
  }, [startRound])

  const overallGrade = computeWeightedOverallGrade(roundsHistory)

  const stats: PitchTrainingStats = {
    totalCorrect,
    totalWrong,
    roundsHistory,
    overallGrade,
  }

  return {
    targetNote,
    phase,
    difficulty,
    stats,
    lastRoundGrade,
    setDifficulty,
    handleSuccess,
    handleMiss,
    giveUp,
  }
}

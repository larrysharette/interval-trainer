"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type { Difficulty } from "@/hooks/use-training-game"
import { applyFiftyFifty, buildFullQuiz, getIntervalLabel } from "@/lib/quiz/choices"
import type { QuizRound } from "@/lib/quiz/queue"
import { QUIZ_TOTAL_ROUNDS } from "@/lib/quiz/queue"
import { getQuizCorrectAnswerLabel } from "@/lib/quiz/round-labels"
import {
  QUIZ_ROUND_GAP_MS,
  type QuizRoundFeedback,
  type QuizRoundLifeline,
  type QuizRoundOutcome,
  type QuizRoundRecord,
} from "@/lib/quiz/round-history"
import { computeQuizScore } from "@/lib/quiz/scoring"
import { saveQuizResult, type QuizResult } from "@/lib/quiz/storage"
import { formatNoteLabel } from "@/lib/audio/pitch"

export type QuizPhase = "setup" | "playing" | "finished"

export const QUIZ_TIMER_SECONDS: Record<Difficulty, number> = {
  easy: 90,
  medium: 60,
  hard: 30,
}

export const MAX_SKIPS = 5

export type QuizSummary = {
  numberCorrect: number
  numberWrong: number
  numberSkipsUsed: number
  numberLifeLinesUsed: number
  overallGrade: number
  roundRecords: QuizRoundRecord[]
}

type QuizStats = {
  numberCorrect: number
  numberWrong: number
  numberSkipsUsed: number
  numberLifeLinesUsed: number
}

function labelForChoice(round: QuizRound, choiceId: string): string {
  if (round.type === "interval") {
    return getIntervalLabel(choiceId as never)
  }
  if (round.type === "pitch") {
    return formatNoteLabel(choiceId as never)
  }
  return choiceId
}

export function useQuickQuiz() {
  const [phase, setPhase] = useState<QuizPhase>("setup")
  const [difficulty, setDifficulty] = useState<Difficulty>("easy")
  const [rounds, setRounds] = useState<QuizRound[]>([])
  const [roundIndex, setRoundIndex] = useState(0)
  const [stats, setStats] = useState<QuizStats>({
    numberCorrect: 0,
    numberWrong: 0,
    numberSkipsUsed: 0,
    numberLifeLinesUsed: 0,
  })
  const [roundRecords, setRoundRecords] = useState<QuizRoundRecord[]>([])
  const [fiftyFiftyUsed, setFiftyFiftyUsed] = useState(false)
  const [guessTwiceUsed, setGuessTwiceUsed] = useState(false)
  const [guessTwiceActive, setGuessTwiceActive] = useState(false)
  const [guessesThisRound, setGuessesThisRound] = useState(0)
  const [disabledChoiceIndices, setDisabledChoiceIndices] = useState<
    number[] | null
  >(null)
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [timerRunning, setTimerRunning] = useState(false)
  const [roundReady, setRoundReady] = useState(false)
  const [roundFeedback, setRoundFeedback] = useState<QuizRoundFeedback | null>(
    null
  )
  const [lastSelectedChoiceId, setLastSelectedChoiceId] = useState<
    string | null
  >(null)
  const [savedResult, setSavedResult] = useState<QuizResult | null>(null)
  const [pitchAttemptFailed, setPitchAttemptFailed] = useState(false)

  const statsRef = useRef<QuizStats>(stats)
  const roundLifelinesRef = useRef<QuizRoundLifeline[]>([])
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const resolvingRef = useRef(false)

  const currentRound = rounds[roundIndex] ?? null

  const syncStats = useCallback((next: QuizStats) => {
    statsRef.current = next
    setStats(next)
  }, [])

  const resetRoundState = useCallback(() => {
    setGuessTwiceActive(false)
    setGuessesThisRound(0)
    setDisabledChoiceIndices(null)
    setRoundReady(false)
    setTimerRunning(false)
    setRoundFeedback(null)
    setLastSelectedChoiceId(null)
    setPitchAttemptFailed(false)
    roundLifelinesRef.current = []
    resolvingRef.current = false
  }, [])

  const finishQuiz = useCallback(() => {
    const current = statsRef.current
    const overallGrade = computeQuizScore({
      numberCorrect: current.numberCorrect,
      numberWrong: current.numberWrong,
      numberSkipsUsed: current.numberSkipsUsed,
    })

    const result = saveQuizResult({
      ...current,
      overallGrade,
    })
    setSavedResult(result)
    setPhase("finished")
    setTimerRunning(false)
  }, [])

  const advanceRound = useCallback(() => {
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current)
      advanceTimeoutRef.current = null
    }

    if (roundIndex + 1 >= QUIZ_TOTAL_ROUNDS) {
      finishQuiz()
      resetRoundState()
      return
    }

    resetRoundState()
    setRoundIndex((prev) => prev + 1)
  }, [roundIndex, resetRoundState, finishQuiz])

  const resolveRound = useCallback(
    (
      outcome: QuizRoundOutcome,
      userAnswerLabel?: string
    ) => {
      if (resolvingRef.current || !currentRound) return
      resolvingRef.current = true
      setTimerRunning(false)

      const correctAnswerLabel = getQuizCorrectAnswerLabel(currentRound)
      setRoundFeedback({
        outcome,
        correctAnswerLabel,
        userAnswerLabel,
      })

      const record: QuizRoundRecord = {
        roundNumber: roundIndex + 1,
        type: currentRound.type,
        outcome,
        correctAnswerLabel,
        userAnswerLabel,
        lifelinesUsed: [...roundLifelinesRef.current],
      }
      setRoundRecords((prev) => [...prev, record])

      const current = statsRef.current
      const next: QuizStats = {
        numberCorrect:
          outcome === "correct"
            ? current.numberCorrect + 1
            : current.numberCorrect,
        numberWrong:
          outcome === "wrong" || outcome === "timeout"
            ? current.numberWrong + 1
            : current.numberWrong,
        numberSkipsUsed:
          outcome === "skip"
            ? current.numberSkipsUsed + 1
            : current.numberSkipsUsed,
        numberLifeLinesUsed: current.numberLifeLinesUsed,
      }
      syncStats(next)

      advanceTimeoutRef.current = setTimeout(() => {
        advanceRound()
      }, QUIZ_ROUND_GAP_MS)
    },
    [currentRound, roundIndex, advanceRound, syncStats]
  )

  const beginQuiz = useCallback(() => {
    const quizRounds = buildFullQuiz()
    const initialStats: QuizStats = {
      numberCorrect: 0,
      numberWrong: 0,
      numberSkipsUsed: 0,
      numberLifeLinesUsed: 0,
    }
    statsRef.current = initialStats
    setStats(initialStats)
    setRoundRecords([])
    setRounds(quizRounds)
    setRoundIndex(0)
    setFiftyFiftyUsed(false)
    setGuessTwiceUsed(false)
    resetRoundState()
    setSavedResult(null)
    setPhase("playing")
  }, [resetRoundState])

  const startRoundTimer = useCallback(() => {
    if (roundFeedback) return
    setTimerSeconds(QUIZ_TIMER_SECONDS[difficulty])
    setTimerRunning(true)
    setRoundReady(true)
  }, [difficulty, roundFeedback])

  const useFiftyFifty = useCallback(() => {
    if (fiftyFiftyUsed || !currentRound || roundFeedback) return false
    if (currentRound.type === "pitch") return false

    const question = currentRound.question
    if (question.type === "pitch") return false

    const disabled = applyFiftyFifty(question)
    setDisabledChoiceIndices(disabled)
    setFiftyFiftyUsed(true)
    roundLifelinesRef.current.push("fiftyFifty")
    syncStats({
      ...statsRef.current,
      numberLifeLinesUsed: statsRef.current.numberLifeLinesUsed + 1,
    })
    return true
  }, [fiftyFiftyUsed, currentRound, roundFeedback, syncStats])

  const useGuessTwice = useCallback(() => {
    if (guessTwiceUsed || roundFeedback) return false
    setGuessTwiceActive(true)
    setGuessTwiceUsed(true)
    roundLifelinesRef.current.push("guessTwice")
    syncStats({
      ...statsRef.current,
      numberLifeLinesUsed: statsRef.current.numberLifeLinesUsed + 1,
    })
    return true
  }, [guessTwiceUsed, roundFeedback, syncStats])

  const useSkip = useCallback(() => {
    if (statsRef.current.numberSkipsUsed >= MAX_SKIPS || roundFeedback) {
      return false
    }
    roundLifelinesRef.current.push("skip")
    resolveRound("skip")
    return true
  }, [resolveRound, roundFeedback])

  const submitChoice = useCallback(
    (choiceId: string) => {
      if (
        !currentRound ||
        !roundReady ||
        resolvingRef.current ||
        roundFeedback
      ) {
        return
      }

      const question = currentRound.question
      let isCorrect = false

      if (question.type === "ear") {
        isCorrect = choiceId === question.targetNote
      } else if (question.type === "interval") {
        isCorrect = choiceId === question.targetIntervalId
      } else {
        return
      }

      const userLabel = labelForChoice(currentRound, choiceId)
      setLastSelectedChoiceId(choiceId)

      const nextGuessCount = guessesThisRound + 1
      setGuessesThisRound(nextGuessCount)

      if (isCorrect) {
        resolveRound("correct", userLabel)
        return
      }

      const maxGuesses = guessTwiceActive ? 2 : 1
      if (nextGuessCount >= maxGuesses) {
        resolveRound("wrong", userLabel)
      }
    },
    [
      currentRound,
      roundReady,
      roundFeedback,
      guessesThisRound,
      guessTwiceActive,
      resolveRound,
    ]
  )

  const submitPitchWrong = useCallback(
    (userAnswerLabel: string) => {
      if (
        !currentRound ||
        currentRound.type !== "pitch" ||
        !roundReady ||
        roundFeedback
      ) {
        return
      }
      if (resolvingRef.current) return
      resolveRound("wrong", userAnswerLabel)
    },
    [currentRound, roundReady, roundFeedback, resolveRound]
  )

  const submitPitchSuccess = useCallback(() => {
    if (
      !currentRound ||
      currentRound.type !== "pitch" ||
      !roundReady ||
      roundFeedback
    ) {
      return
    }
    if (resolvingRef.current) return
    resolveRound("correct", getQuizCorrectAnswerLabel(currentRound))
  }, [currentRound, roundReady, roundFeedback, resolveRound])

  const handlePitchTimeout = useCallback(() => {
    if (
      !currentRound ||
      currentRound.type !== "pitch" ||
      !roundReady ||
      roundFeedback
    ) {
      return
    }
    if (resolvingRef.current) return

    if (guessTwiceActive && !pitchAttemptFailed) {
      setPitchAttemptFailed(true)
      setTimerSeconds(QUIZ_TIMER_SECONDS[difficulty])
      setTimerRunning(true)
      resolvingRef.current = false
      return
    }

    resolveRound("timeout")
  }, [
    currentRound,
    roundReady,
    roundFeedback,
    guessTwiceActive,
    pitchAttemptFailed,
    difficulty,
    resolveRound,
  ])

  const resetToSetup = useCallback(() => {
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current)
    }
    setPhase("setup")
    setRounds([])
    setRoundIndex(0)
    setRoundRecords([])
    resetRoundState()
    setSavedResult(null)
  }, [resetRoundState])

  useEffect(() => {
    if (!timerRunning) {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
      return
    }

    timerIntervalRef.current = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current)
        timerIntervalRef.current = null
      }
    }
  }, [timerRunning])

  useEffect(() => {
    if (
      !timerRunning &&
      timerSeconds === 0 &&
      roundReady &&
      phase === "playing" &&
      !resolvingRef.current &&
      !roundFeedback
    ) {
      if (currentRound?.type === "pitch") {
        handlePitchTimeout()
      } else if (currentRound?.type === "ear" || currentRound?.type === "interval") {
        resolveRound("timeout")
      }
    }
  }, [
    timerRunning,
    timerSeconds,
    roundReady,
    phase,
    currentRound,
    roundFeedback,
    resolveRound,
    handlePitchTimeout,
  ])

  useEffect(() => {
    return () => {
      if (advanceTimeoutRef.current) {
        clearTimeout(advanceTimeoutRef.current)
      }
    }
  }, [])

  const summary: QuizSummary = {
    ...stats,
    roundRecords,
    overallGrade: computeQuizScore({
      numberCorrect: stats.numberCorrect,
      numberWrong: stats.numberWrong,
      numberSkipsUsed: stats.numberSkipsUsed,
    }),
  }

  return {
    phase,
    difficulty,
    setDifficulty,
    beginQuiz,
    resetToSetup,
    currentRound,
    roundIndex,
    totalRounds: QUIZ_TOTAL_ROUNDS,
    summary,
    savedResult,
    timerSeconds,
    timerRunning,
    roundReady,
    roundFeedback,
    lastSelectedChoiceId,
    startRoundTimer,
    submitChoice,
    submitPitchSuccess,
    submitPitchWrong,
    useFiftyFifty,
    useGuessTwice,
    useSkip,
    fiftyFiftyUsed,
    guessTwiceUsed,
    guessTwiceActive,
    guessesThisRound,
    disabledChoiceIndices,
    pitchAttemptFailed,
  }
}

"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type { GuessDirection } from "@/lib/training/distance"
import { MAX_SEMITONE_DISTANCE } from "@/lib/training/distance"
import {
  computeTrainingRoundGrade,
  computeWeightedOverallGrade,
  type TrainingOverallGrade,
  type TrainingRoundGrade,
} from "@/lib/training/grading"
import {
  computeAvgRoundAccuracy,
  computeDistanceWeightedAccuracy,
  type GuessContribution,
} from "@/lib/training/stats"

export type Difficulty = "easy" | "medium" | "hard"
export type AutoRepeat = "off" | "2" | "3" | "5" | "10" | "continuous"
export type TrainingPhase = "idle" | "playing" | "correct"

export const WRONG_GUESS_COOLDOWN_MS = 2500

export type TrainingStats = {
  totalCorrect: number
  totalWrong: number
  roundsHistory: TrainingRoundGrade[]
  accuracy: number
  avgRoundAccuracy: number
  overallGrade: TrainingOverallGrade | null
}

type UseTrainingGameOptions<TAnswer extends string, TQuestion> = {
  generateQuestion: () => TQuestion
  getTargetAnswer: (question: TQuestion) => TAnswer
  playQuestion: (question: TQuestion) => Promise<void>
  playPreview: (answer: TAnswer, question: TQuestion) => Promise<void>
  playQuestionContinuous?: (question: TQuestion) => Promise<void>
  stopQuestionContinuous?: () => void
  getGuessDistance: (guess: TAnswer, target: TAnswer) => number
  getGuessDirection: (guess: TAnswer, target: TAnswer) => GuessDirection
  playWrongPreview?: (guess: TAnswer, question: TQuestion) => Promise<void>
  maxGuessDistance?: number
}

export function useTrainingGame<TAnswer extends string, TQuestion>({
  generateQuestion,
  getTargetAnswer,
  playQuestion,
  playPreview,
  playQuestionContinuous,
  stopQuestionContinuous,
  getGuessDistance,
  getGuessDirection,
  playWrongPreview,
  maxGuessDistance = MAX_SEMITONE_DISTANCE,
}: UseTrainingGameOptions<TAnswer, TQuestion>) {
  const [question, setQuestion] = useState<TQuestion | null>(null)
  const [targetAnswer, setTargetAnswer] = useState<TAnswer | null>(null)
  const [disabledAnswers, setDisabledAnswers] = useState<Set<TAnswer>>(
    () => new Set()
  )
  const [correctAnswer, setCorrectAnswer] = useState<TAnswer | null>(null)
  const [phase, setPhase] = useState<TrainingPhase>("idle")
  const [difficulty, setDifficulty] = useState<Difficulty>("easy")
  const [autoRepeat, setAutoRepeat] = useState<AutoRepeat>("off")
  const [totalCorrect, setTotalCorrect] = useState(0)
  const [totalWrong, setTotalWrong] = useState(0)
  const [roundsHistory, setRoundsHistory] = useState<TrainingRoundGrade[]>([])
  const [lastRoundGrade, setLastRoundGrade] = useState<TrainingRoundGrade | null>(
    null
  )
  const [lastClue, setLastClue] = useState<GuessDirection | null>(null)
  const [isGuessCooldown, setIsGuessCooldown] = useState(false)
  const [guessContributions, setGuessContributions] = useState<
    GuessContribution[]
  >([])

  const wrongGuessesThisRoundRef = useRef<{ distance: number }[]>([])
  const roundStartMsRef = useRef<number>(Date.now())
  const questionRef = useRef<TQuestion | null>(null)
  const autoRepeatRef = useRef(autoRepeat)
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const guessCooldownTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  )
  const isGuessCooldownRef = useRef(false)

  const generateQuestionRef = useRef(generateQuestion)
  const getTargetAnswerRef = useRef(getTargetAnswer)
  const playQuestionRef = useRef(playQuestion)
  const playPreviewRef = useRef(playPreview)
  const playWrongPreviewRef = useRef(playWrongPreview)
  const playQuestionContinuousRef = useRef(playQuestionContinuous)
  const stopQuestionContinuousRef = useRef(stopQuestionContinuous)
  const getGuessDistanceRef = useRef(getGuessDistance)
  const getGuessDirectionRef = useRef(getGuessDirection)

  generateQuestionRef.current = generateQuestion
  getTargetAnswerRef.current = getTargetAnswer
  playQuestionRef.current = playQuestion
  playPreviewRef.current = playPreview
  playWrongPreviewRef.current = playWrongPreview
  playQuestionContinuousRef.current = playQuestionContinuous
  stopQuestionContinuousRef.current = stopQuestionContinuous
  getGuessDistanceRef.current = getGuessDistance
  getGuessDirectionRef.current = getGuessDirection
  autoRepeatRef.current = autoRepeat

  const clearAdvanceTimeout = useCallback(() => {
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current)
      advanceTimeoutRef.current = null
    }
  }, [])

  const clearGuessCooldown = useCallback(() => {
    if (guessCooldownTimeoutRef.current) {
      clearTimeout(guessCooldownTimeoutRef.current)
      guessCooldownTimeoutRef.current = null
    }
    isGuessCooldownRef.current = false
    setIsGuessCooldown(false)
  }, [])

  const startGuessCooldown = useCallback(() => {
    clearGuessCooldown()
    isGuessCooldownRef.current = true
    setIsGuessCooldown(true)
    guessCooldownTimeoutRef.current = setTimeout(() => {
      isGuessCooldownRef.current = false
      setIsGuessCooldown(false)
      guessCooldownTimeoutRef.current = null
    }, WRONG_GUESS_COOLDOWN_MS)
  }, [clearGuessCooldown])

  const stopContinuousPlayback = useCallback(() => {
    stopQuestionContinuousRef.current?.()
  }, [])

  const startNewRound = useCallback(() => {
    clearAdvanceTimeout()
    clearGuessCooldown()
    stopContinuousPlayback()

    const nextQuestion = generateQuestionRef.current()
    const nextTarget = getTargetAnswerRef.current(nextQuestion)

    wrongGuessesThisRoundRef.current = []
    roundStartMsRef.current = Date.now()
    questionRef.current = nextQuestion
    setQuestion(nextQuestion)
    setTargetAnswer(nextTarget)
    setDisabledAnswers(new Set())
    setCorrectAnswer(null)
    setLastClue(null)
    setLastRoundGrade(null)
    setPhase("playing")

    if (autoRepeatRef.current === "continuous") {
      void playQuestionContinuousRef.current?.(nextQuestion)
      return
    }

    void playQuestionRef.current(nextQuestion)
  }, [clearAdvanceTimeout, clearGuessCooldown, stopContinuousPlayback])

  useEffect(() => {
    startNewRound()
    return () => {
      clearAdvanceTimeout()
      clearGuessCooldown()
      stopContinuousPlayback()
    }
  }, [startNewRound, clearAdvanceTimeout, clearGuessCooldown, stopContinuousPlayback])

  const replayQuestion = useCallback(() => {
    if (!questionRef.current) return

    if (autoRepeatRef.current === "continuous") {
      stopContinuousPlayback()
      void playQuestionContinuousRef.current?.(questionRef.current)
      return
    }

    void playQuestionRef.current(questionRef.current)
  }, [stopContinuousPlayback])

  useEffect(() => {
    if (autoRepeat !== "continuous") {
      stopContinuousPlayback()
    }

    if (autoRepeat === "off" || autoRepeat === "continuous" || phase !== "playing" || !question) {
      return
    }

    const intervalMs = Number(autoRepeat) * 1000
    const intervalId = setInterval(() => {
      if (questionRef.current) {
        void playQuestionRef.current(questionRef.current)
      }
    }, intervalMs)

    return () => clearInterval(intervalId)
  }, [autoRepeat, phase, question, stopContinuousPlayback])

  useEffect(() => {
    if (autoRepeat !== "continuous" || phase !== "playing" || !question) {
      stopContinuousPlayback()
      return
    }

    void playQuestionContinuousRef.current?.(question)

    return stopContinuousPlayback
  }, [autoRepeat, phase, question, stopContinuousPlayback])

  const handleGuess = useCallback(
    async (
      answer: TAnswer,
      options?: { skipPreview?: boolean; isSingSubmit?: boolean }
    ) => {
      if (
        phase !== "playing" ||
        !question ||
        !targetAnswer ||
        disabledAnswers.has(answer) ||
        isGuessCooldownRef.current
      ) {
        return
      }

      const isCorrect = answer === targetAnswer
      const distance = isCorrect
        ? 0
        : getGuessDistanceRef.current(answer, targetAnswer)

      if (difficulty === "easy" && !options?.skipPreview) {
        if (options?.isSingSubmit && !isCorrect) {
          await playWrongPreviewRef.current?.(answer, question)
        } else if (!options?.isSingSubmit) {
          await playPreviewRef.current(answer, question)
        }
      }

      if (isCorrect) {
        stopContinuousPlayback()
        setCorrectAnswer(answer)
        setPhase("correct")
        setTotalCorrect((prev) => prev + 1)
        setLastClue(null)

        const reactionTimeMs = Date.now() - roundStartMsRef.current
        const roundGrade = computeTrainingRoundGrade({
          wrongGuesses: wrongGuessesThisRoundRef.current,
          reactionTimeMs,
          maxDistance: maxGuessDistance,
        })

        setLastRoundGrade(roundGrade)
        setRoundsHistory((prev) => [...prev, roundGrade])
        setGuessContributions((prev) => [
          ...prev,
          { isCorrect: true, distance: 0 },
        ])

        advanceTimeoutRef.current = setTimeout(() => {
          startNewRound()
        }, 3000)
        return
      }

      wrongGuessesThisRoundRef.current.push({ distance })
      setTotalWrong((prev) => prev + 1)
      setDisabledAnswers((prev) => new Set(prev).add(answer))
      setGuessContributions((prev) => [
        ...prev,
        { isCorrect: false, distance },
      ])

      if (difficulty === "easy" || difficulty === "medium") {
        setLastClue(getGuessDirectionRef.current(answer, targetAnswer))
      }

      startGuessCooldown()
    },
    [
      phase,
      question,
      targetAnswer,
      disabledAnswers,
      difficulty,
      startNewRound,
      startGuessCooldown,
      stopContinuousPlayback,
      maxGuessDistance,
    ]
  )

  const submitAnswer = useCallback(
    (answer: TAnswer) => {
      void handleGuess(answer, { isSingSubmit: true })
    },
    [handleGuess]
  )

  const overallGrade = computeWeightedOverallGrade(roundsHistory)

  const stats: TrainingStats = {
    totalCorrect,
    totalWrong,
    roundsHistory,
    accuracy: computeDistanceWeightedAccuracy(
      guessContributions,
      maxGuessDistance
    ),
    avgRoundAccuracy: computeAvgRoundAccuracy(roundsHistory),
    overallGrade,
  }

  return {
    question,
    targetAnswer,
    disabledAnswers,
    correctAnswer,
    phase,
    difficulty,
    autoRepeat,
    stats,
    lastRoundGrade,
    lastClue,
    isGuessCooldown,
    setDifficulty,
    setAutoRepeat,
    handleGuess,
    submitAnswer,
    replayQuestion,
    startNewRound,
  }
}

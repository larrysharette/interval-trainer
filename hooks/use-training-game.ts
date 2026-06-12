"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import {
  computeAccuracy,
  computeAvgWrongPerRound,
} from "@/lib/training/stats"

export type Difficulty = "easy" | "hard"
export type AutoRepeat = "off" | "2" | "3" | "5" | "10" | "continuous"
export type TrainingPhase = "idle" | "playing" | "correct"

export type TrainingStats = {
  totalCorrect: number
  totalWrong: number
  roundsHistory: number[]
  accuracy: number
  avgWrongPerRound: number
}

type UseTrainingGameOptions<TAnswer extends string, TQuestion> = {
  generateQuestion: () => TQuestion
  getTargetAnswer: (question: TQuestion) => TAnswer
  playQuestion: (question: TQuestion) => Promise<void>
  playPreview: (answer: TAnswer, question: TQuestion) => Promise<void>
  playQuestionContinuous?: (question: TQuestion) => Promise<void>
  stopQuestionContinuous?: () => void
}

export function useTrainingGame<TAnswer extends string, TQuestion>({
  generateQuestion,
  getTargetAnswer,
  playQuestion,
  playPreview,
  playQuestionContinuous,
  stopQuestionContinuous,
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
  const [roundsHistory, setRoundsHistory] = useState<number[]>([])

  const wrongThisRoundRef = useRef(0)
  const questionRef = useRef<TQuestion | null>(null)
  const autoRepeatRef = useRef(autoRepeat)
  const advanceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const generateQuestionRef = useRef(generateQuestion)
  const getTargetAnswerRef = useRef(getTargetAnswer)
  const playQuestionRef = useRef(playQuestion)
  const playPreviewRef = useRef(playPreview)
  const playQuestionContinuousRef = useRef(playQuestionContinuous)
  const stopQuestionContinuousRef = useRef(stopQuestionContinuous)

  generateQuestionRef.current = generateQuestion
  getTargetAnswerRef.current = getTargetAnswer
  playQuestionRef.current = playQuestion
  playPreviewRef.current = playPreview
  playQuestionContinuousRef.current = playQuestionContinuous
  stopQuestionContinuousRef.current = stopQuestionContinuous
  autoRepeatRef.current = autoRepeat

  const clearAdvanceTimeout = useCallback(() => {
    if (advanceTimeoutRef.current) {
      clearTimeout(advanceTimeoutRef.current)
      advanceTimeoutRef.current = null
    }
  }, [])

  const stopContinuousPlayback = useCallback(() => {
    stopQuestionContinuousRef.current?.()
  }, [])

  const startNewRound = useCallback(() => {
    clearAdvanceTimeout()
    stopContinuousPlayback()

    const nextQuestion = generateQuestionRef.current()
    const nextTarget = getTargetAnswerRef.current(nextQuestion)

    wrongThisRoundRef.current = 0
    questionRef.current = nextQuestion
    setQuestion(nextQuestion)
    setTargetAnswer(nextTarget)
    setDisabledAnswers(new Set())
    setCorrectAnswer(null)
    setPhase("playing")

    if (autoRepeatRef.current === "continuous") {
      void playQuestionContinuousRef.current?.(nextQuestion)
      return
    }

    void playQuestionRef.current(nextQuestion)
  }, [clearAdvanceTimeout, stopContinuousPlayback])

  useEffect(() => {
    startNewRound()
    return () => {
      clearAdvanceTimeout()
      stopContinuousPlayback()
    }
  }, [startNewRound, clearAdvanceTimeout, stopContinuousPlayback])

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
    async (answer: TAnswer, options?: { skipPreview?: boolean }) => {
      if (
        phase !== "playing" ||
        !question ||
        !targetAnswer ||
        disabledAnswers.has(answer)
      ) {
        return
      }

      if (difficulty === "easy" && !options?.skipPreview) {
        await playPreviewRef.current(answer, question)
      }

      if (answer === targetAnswer) {
        stopContinuousPlayback()
        setCorrectAnswer(answer)
        setPhase("correct")
        setTotalCorrect((prev) => prev + 1)
        setRoundsHistory((prev) => [...prev, wrongThisRoundRef.current])

        advanceTimeoutRef.current = setTimeout(() => {
          startNewRound()
        }, 3000)
        return
      }

      wrongThisRoundRef.current += 1
      setTotalWrong((prev) => prev + 1)
      setDisabledAnswers((prev) => new Set(prev).add(answer))
    },
    [
      phase,
      question,
      targetAnswer,
      disabledAnswers,
      difficulty,
      startNewRound,
      stopContinuousPlayback,
    ]
  )

  const submitAnswer = useCallback(
    (answer: TAnswer) => {
      void handleGuess(answer, { skipPreview: true })
    },
    [handleGuess]
  )

  const stats: TrainingStats = {
    totalCorrect,
    totalWrong,
    roundsHistory,
    accuracy: computeAccuracy(totalCorrect, totalWrong),
    avgWrongPerRound: computeAvgWrongPerRound(roundsHistory),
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
    setDifficulty,
    setAutoRepeat,
    handleGuess,
    submitAnswer,
    replayQuestion,
    startNewRound,
  }
}

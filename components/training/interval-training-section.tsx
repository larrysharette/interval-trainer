"use client"

import { useCallback, useMemo, useState } from "react"

import { AnswerGrid } from "@/components/training/answer-grid"
import { RoundProgressChart } from "@/components/training/round-progress-chart"
import { StatsPanel } from "@/components/training/stats-panel"
import { TrainingControls } from "@/components/training/training-controls"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import { useRecentExclusionPicker } from "@/hooks/use-recent-exclusion-picker"
import { useTrainingGame } from "@/hooks/use-training-game"
import {
  buildInterval,
  INTERVALS,
  type IntervalId,
} from "@/lib/audio/intervals"
import { DEFAULT_OCTAVE, randomNote, type NoteName } from "@/lib/audio/notes"

const INTERVAL_IDS = INTERVALS.map((interval) => interval.id)

type IntervalQuestion = {
  root: NoteName
  intervalId: IntervalId
  first: NoteName
  second: NoteName
  secondOctave: number
}

const INTERVAL_OPTIONS = INTERVALS.map((interval) => ({
  id: interval.id,
  label: interval.label,
  shortLabel: interval.label
    .replace("Minor", "m")
    .replace("Major", "M")
    .replace("Perfect", "P")
    .replace("Unison", "Unison")
    .replace("Tritone", "TT")
    .replace("Octave", "Oct"),
}))

export function IntervalTrainingSection() {
  const [playbackMode, setPlaybackMode] = useState<"melodic" | "harmonic">(
    "melodic"
  )
  const { playMelodic, playHarmonic } = useAudioPlayer()
  const pickInterval = useRecentExclusionPicker(INTERVAL_IDS)

  const playInterval = useCallback(
    async (
      first: NoteName,
      second: NoteName,
      octave: number,
      secondOctave: number
    ) => {
      if (playbackMode === "melodic") {
        await playMelodic(first, second, octave, secondOctave)
      } else {
        await playHarmonic(first, second, octave, secondOctave)
      }
    },
    [playbackMode, playMelodic, playHarmonic]
  )

  const generateQuestion = useCallback((): IntervalQuestion => {
    const root = randomNote()
    const intervalId = pickInterval()
    const { first, second, secondOctave } = buildInterval(
      root,
      intervalId,
      DEFAULT_OCTAVE
    )

    return {
      root,
      intervalId,
      first,
      second,
      secondOctave,
    }
  }, [pickInterval])

  const getTargetAnswer = useCallback((question: IntervalQuestion) => {
    return question.intervalId
  }, [])

  const playQuestion = useCallback(
    async (question: IntervalQuestion) => {
      await playInterval(
        question.first,
        question.second,
        DEFAULT_OCTAVE,
        question.secondOctave
      )
    },
    [playInterval]
  )

  const playPreview = useCallback(
    async (answer: IntervalId, root: NoteName) => {
      const { first, second, secondOctave } = buildInterval(
        root,
        answer,
        DEFAULT_OCTAVE
      )
      await playInterval(first, second, DEFAULT_OCTAVE, secondOctave)
    },
    [playInterval]
  )

  const gameOptions = useMemo(
    () => ({
      generateQuestion,
      getTargetAnswer,
      playQuestion,
      playPreview: (answer: IntervalId, question: IntervalQuestion) =>
        playPreview(answer, question.root),
    }),
    [generateQuestion, getTargetAnswer, playQuestion, playPreview]
  )

  const {
    disabledAnswers,
    correctAnswer,
    phase,
    difficulty,
    autoRepeat,
    stats,
    setDifficulty,
    setAutoRepeat,
    handleGuess,
    replayQuestion,
  } = useTrainingGame(gameOptions)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interval Training</CardTitle>
        <CardDescription>
          Identify the interval between two notes. Choose melodic or harmonic
          playback.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <TrainingControls
          autoRepeat={autoRepeat}
          difficulty={difficulty}
          playbackMode={playbackMode}
          onAutoRepeatChange={setAutoRepeat}
          onDifficultyChange={setDifficulty}
          onPlaybackModeChange={setPlaybackMode}
          onReplay={replayQuestion}
        />

        <Separator />

        <AnswerGrid
          options={INTERVAL_OPTIONS}
          disabledAnswers={disabledAnswers}
          correctAnswer={correctAnswer}
          phase={phase}
          onSelect={handleGuess}
        />

        <Separator />

        <StatsPanel stats={stats} />

        <RoundProgressChart roundsHistory={stats.roundsHistory} />
      </CardContent>
    </Card>
  )
}

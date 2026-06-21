"use client"

import { useCallback, useMemo, useState } from "react"

import { NotePickerGrid } from "@/components/playground/note-picker-grid"
import { RoundProgressChart } from "@/components/training/round-progress-chart"
import { StatsPanel } from "@/components/training/stats-panel"
import { TrainingClueBanner } from "@/components/training/training-clue-banner"
import { TrainingControls } from "@/components/training/training-controls"
import { TrainingGradePanel } from "@/components/training/training-grade-panel"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import { useRecentExclusionPicker } from "@/hooks/use-recent-exclusion-picker"
import { useTrainingGame } from "@/hooks/use-training-game"
import {
  DEFAULT_OCTAVE,
  DEFAULT_ROOT_NOTE,
  NOTES,
  type NoteName,
} from "@/lib/audio/notes"
import { getNoteDirectionFromRoot, noteDistance } from "@/lib/training/distance"

type EarQuestion = {
  note: NoteName
}

export function EarTrainingSection() {
  const [rootNote, setRootNote] = useState<NoteName>(DEFAULT_ROOT_NOTE)
  const {
    playSingleNote,
    previewNote,
    playContinuousNote,
    stopContinuousNote,
  } = useAudioPlayer()
  const pickNote = useRecentExclusionPicker(NOTES)

  const generateQuestion = useCallback((): EarQuestion => {
    return { note: pickNote() }
  }, [pickNote])

  const getTargetAnswer = useCallback((question: EarQuestion) => {
    return question.note
  }, [])

  const playQuestion = useCallback(
    async (question: EarQuestion) => {
      await playSingleNote(question.note, DEFAULT_OCTAVE)
    },
    [playSingleNote]
  )

  const playPreview = useCallback(
    async (answer: NoteName) => {
      await previewNote(answer, DEFAULT_OCTAVE)
    },
    [previewNote]
  )

  const playQuestionContinuous = useCallback(
    async (question: EarQuestion) => {
      await playContinuousNote(question.note, DEFAULT_OCTAVE)
    },
    [playContinuousNote]
  )

  const stopQuestionContinuous = useCallback(() => {
    stopContinuousNote()
  }, [stopContinuousNote])

  const playWrongPreview = useCallback(
    async (answer: NoteName) => {
      await previewNote(answer, DEFAULT_OCTAVE)
    },
    [previewNote]
  )

  const gameOptions = useMemo(
    () => ({
      generateQuestion,
      getTargetAnswer,
      playQuestion,
      playPreview: (answer: NoteName, _question: EarQuestion) =>
        playPreview(answer),
      playQuestionContinuous,
      stopQuestionContinuous,
      getGuessDistance: (guess: NoteName, target: NoteName) =>
        noteDistance(guess, target),
      getGuessDirection: (guess: NoteName, target: NoteName) =>
        getNoteDirectionFromRoot(guess, target, rootNote),
      playWrongPreview: (answer: NoteName, _question: EarQuestion) =>
        playWrongPreview(answer),
    }),
    [
      generateQuestion,
      getTargetAnswer,
      playQuestion,
      playPreview,
      playQuestionContinuous,
      stopQuestionContinuous,
      playWrongPreview,
      rootNote,
    ]
  )

  const {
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
    replayQuestion,
  } = useTrainingGame(gameOptions)

  return (
    <Card className="shadow-sm">
      <CardContent className="flex flex-col gap-6 pt-(--card-spacing)">
        <TrainingControls
          autoRepeat={autoRepeat}
          difficulty={difficulty}
          onAutoRepeatChange={setAutoRepeat}
          onDifficultyChange={setDifficulty}
          onReplay={replayQuestion}
          rootNote={rootNote}
          onRootNoteChange={setRootNote}
        />

        <Separator />

        <TrainingClueBanner clue={lastClue} />

        <NotePickerGrid
          rootNote={rootNote}
          disabledNotes={disabledAnswers}
          correctNote={correctAnswer}
          isRoundComplete={phase === "correct"}
          isInputLocked={isGuessCooldown}
          onSelect={handleGuess}
        />

        {phase === "correct" && lastRoundGrade ? (
          <TrainingGradePanel grade={lastRoundGrade} />
        ) : null}

        <Separator />

        <StatsPanel stats={stats} />

        <RoundProgressChart roundsHistory={stats.roundsHistory} />
      </CardContent>
    </Card>
  )
}

"use client"

import { useCallback, useMemo, useState } from "react"

import { NotePickerGrid } from "@/components/playground/note-picker-grid"
import { RoundProgressChart } from "@/components/training/round-progress-chart"
import { RootNoteSelect } from "@/components/training/root-note-select"
import {
  SingModeToggle,
  type InputMode,
} from "@/components/training/sing-mode-toggle"
import { SingTunerPanel } from "@/components/training/sing-tuner-panel"
import { StatsPanel } from "@/components/training/stats-panel"
import { TrainingClueBanner } from "@/components/training/training-clue-banner"
import { TrainingControls } from "@/components/training/training-controls"
import { TrainingGradePanel } from "@/components/training/training-grade-panel"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import { useMicAccess } from "@/hooks/use-mic-access"
import { useRecentExclusionPicker } from "@/hooks/use-recent-exclusion-picker"
import { useSingAnswer } from "@/hooks/use-sing-answer"
import { useTrainingGame } from "@/hooks/use-training-game"
import { MicAccessGate } from "@/components/tuner/mic-access-gate"
import { MicInputSettings } from "@/components/tuner/mic-input-settings"
import { SingHoldSelect } from "@/components/training/sing-hold-select"
import { useSingHoldSeconds } from "@/hooks/use-sing-hold-seconds"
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
  const [inputMode, setInputMode] = useState<InputMode>("click")
  const [rootNote, setRootNote] = useState<NoteName>(DEFAULT_ROOT_NOTE)
  const micAccess = useMicAccess()
  const { holdSeconds, setHoldSeconds } = useSingHoldSeconds()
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
    submitAnswer,
    replayQuestion,
  } = useTrainingGame(gameOptions)

  const singAnswer = useSingAnswer({
    enabled:
      inputMode === "sing" && phase === "playing" && micAccess.isReady,
    deviceId: micAccess.selectedDeviceId || null,
    holdSeconds,
    onSubmit: (note) => submitAnswer(note),
  })

  const noteGrid = (
    <NotePickerGrid
      rootNote={rootNote}
      disabledNotes={disabledAnswers}
      correctNote={correctAnswer}
      isRoundComplete={phase === "correct"}
      isInputLocked={isGuessCooldown}
      onSelect={handleGuess}
    />
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ear Training</CardTitle>
        <CardDescription>
          Identify the note you hear. The note grid is ordered from your chosen
          root, so &quot;too high&quot; and &quot;too low&quot; clues match
          left-to-right position.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <TrainingControls
          autoRepeat={autoRepeat}
          difficulty={difficulty}
          onAutoRepeatChange={setAutoRepeat}
          onDifficultyChange={setDifficulty}
          onReplay={replayQuestion}
          rootNote={rootNote}
          onRootNoteChange={setRootNote}
        />

        <SingModeToggle mode={inputMode} onModeChange={setInputMode} />

        {inputMode === "sing" ? (
          <MicAccessGate
            status={micAccess.status}
            error={micAccess.error}
            onRequestAccess={() => void micAccess.requestAccess()}
          >
            <div className="flex items-center justify-between gap-4">
              <MicInputSettings
                devices={micAccess.devices}
                selectedDeviceId={micAccess.selectedDeviceId}
                onDeviceChange={micAccess.selectDevice}
                isListening={singAnswer.isListening}
                onRestart={(deviceId) =>
                  void singAnswer.restartMic(deviceId || null)
                }
              />
              <SingHoldSelect value={holdSeconds} onChange={setHoldSeconds} />
            </div>
          </MicAccessGate>
        ) : null}

        <Separator />

        <TrainingClueBanner clue={lastClue} />

        {inputMode === "sing" ? (
          micAccess.isReady ? (
            <SingTunerPanel
              prompt="Sing the note you hear."
              detectedNote={singAnswer.detectedNote}
              frequency={singAnswer.reading?.frequency ?? null}
              confidence={singAnswer.confidence}
              cents={singAnswer.cents}
              lockedNote={singAnswer.lockedNote}
              isHoldingNote={singAnswer.isHoldingNote}
              holdSecondsRemaining={singAnswer.holdSecondsRemaining}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Enable your microphone to sing your answer.
            </p>
          )
        ) : (
          noteGrid
        )}

        {inputMode === "sing" ? noteGrid : null}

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

"use client"

import { useCallback, useMemo, useState } from "react"

import { AnswerGrid } from "@/components/training/answer-grid"
import { RoundProgressChart } from "@/components/training/round-progress-chart"
import {
  SingModeToggle,
  type InputMode,
} from "@/components/training/sing-mode-toggle"
import { SingTunerPanel } from "@/components/training/sing-tuner-panel"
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
import { useSingAnswer } from "@/hooks/use-sing-answer"
import { useTrainingGame } from "@/hooks/use-training-game"
import {
  MicInputSettings,
  useMicInputSelection,
} from "@/components/tuner/mic-input-settings"
import { SingHoldSelect } from "@/components/training/sing-hold-select"
import { useSingHoldSeconds } from "@/hooks/use-sing-hold-seconds"
import { DEFAULT_OCTAVE, NOTES, type NoteName } from "@/lib/audio/notes"

type EarQuestion = {
  note: NoteName
}

const NOTE_OPTIONS = NOTES.map((note) => ({
  id: note,
  label: note,
}))

export function EarTrainingSection() {
  const [inputMode, setInputMode] = useState<InputMode>("click")
  const { devices, selectedDeviceId, selectDevice } = useMicInputSelection()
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

  const gameOptions = useMemo(
    () => ({
      generateQuestion,
      getTargetAnswer,
      playQuestion,
      playPreview: (answer: NoteName, _question: EarQuestion) =>
        playPreview(answer),
      playQuestionContinuous,
      stopQuestionContinuous,
    }),
    [
      generateQuestion,
      getTargetAnswer,
      playQuestion,
      playPreview,
      playQuestionContinuous,
      stopQuestionContinuous,
    ]
  )

  const {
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
  } = useTrainingGame(gameOptions)

  const singAnswer = useSingAnswer({
    enabled: inputMode === "sing" && phase === "playing",
    deviceId: selectedDeviceId || null,
    holdSeconds,
    onSubmit: (note) => submitAnswer(note),
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ear Training</CardTitle>
        <CardDescription>
          Identify the note you hear. Wrong answers are disabled until the next
          round.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <TrainingControls
          autoRepeat={autoRepeat}
          difficulty={difficulty}
          onAutoRepeatChange={setAutoRepeat}
          onDifficultyChange={setDifficulty}
          onReplay={replayQuestion}
        />

        <SingModeToggle mode={inputMode} onModeChange={setInputMode} />

        {inputMode === "sing" ? (
          <div className="flex items-center justify-between gap-4">
            <MicInputSettings
              devices={devices}
              selectedDeviceId={selectedDeviceId}
              onDeviceChange={selectDevice}
              isListening={singAnswer.isListening}
              onRestart={(deviceId) =>
                void singAnswer.restartMic(deviceId || null)
              }
            />
            <SingHoldSelect value={holdSeconds} onChange={setHoldSeconds} />
          </div>
        ) : null}

        <Separator />

        {inputMode === "sing" ? (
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
          <AnswerGrid
            options={NOTE_OPTIONS}
            disabledAnswers={disabledAnswers}
            correctAnswer={correctAnswer}
            phase={phase}
            onSelect={handleGuess}
          />
        )}

        {inputMode === "sing" ? (
          <AnswerGrid
            options={NOTE_OPTIONS}
            disabledAnswers={disabledAnswers}
            correctAnswer={correctAnswer}
            phase={phase}
            onSelect={handleGuess}
          />
        ) : null}

        <Separator />

        <StatsPanel stats={stats} />

        <RoundProgressChart roundsHistory={stats.roundsHistory} />
      </CardContent>
    </Card>
  )
}

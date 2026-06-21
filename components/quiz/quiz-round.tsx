"use client"

import { useEffect, useMemo, useRef } from "react"
import { Volume2Icon } from "lucide-react"

import { QuizChoiceGrid } from "@/components/quiz/quiz-choice-grid"
import { QuizLifelines } from "@/components/quiz/quiz-lifelines"
import { QuizRoundFeedbackBanner } from "@/components/quiz/quiz-round-feedback"
import { QuizTimer } from "@/components/quiz/quiz-timer"
import { MicAccessGate } from "@/components/tuner/mic-access-gate"
import { SingCapturePanel } from "@/components/tuner/sing-capture-panel"
import { Button } from "@/components/ui/button"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import { useMicAccess } from "@/hooks/use-mic-access"
import { usePitchDetector } from "@/hooks/use-pitch-detector"
import { useSingHoldLock } from "@/hooks/use-sing-hold-lock"
import { toChoiceOptions } from "@/lib/quiz/choices"
import type { QuizRound } from "@/lib/quiz/queue"
import type { QuizRoundFeedback } from "@/lib/quiz/round-history"
import { getQuizCorrectAnswerLabel } from "@/lib/quiz/round-labels"
import {
  formatNoteLabel,
  isOnTargetPitchClass,
} from "@/lib/audio/pitch"
import { DEFAULT_OCTAVE, noteToFrequency } from "@/lib/audio/notes"
import { SING_TOLERANCE_CENTS } from "@/lib/audio/pitch-config"

type QuizRoundViewProps = {
  round: QuizRound
  roundNumber: number
  totalRounds: number
  timerSeconds: number
  timerRunning: boolean
  roundReady: boolean
  roundFeedback: QuizRoundFeedback | null
  lastSelectedChoiceId: string | null
  disabledChoiceIndices: number[] | null
  fiftyFiftyUsed: boolean
  guessTwiceUsed: boolean
  skipsUsed: number
  onStartTimer: () => void
  onSubmitChoice: (choiceId: string) => void
  onPitchSuccess: () => void
  onPitchWrong: (userAnswerLabel: string) => void
  onFiftyFifty: () => void
  onGuessTwice: () => void
  onSkip: () => void
}

export function QuizRoundView({
  round,
  roundNumber,
  totalRounds,
  timerSeconds,
  timerRunning,
  roundReady,
  roundFeedback,
  lastSelectedChoiceId,
  disabledChoiceIndices,
  fiftyFiftyUsed,
  guessTwiceUsed,
  skipsUsed,
  onStartTimer,
  onSubmitChoice,
  onPitchSuccess,
  onPitchWrong,
  onFiftyFifty,
  onGuessTwice,
  onSkip,
}: QuizRoundViewProps) {
  const { playSingleNote, playMelodic } = useAudioPlayer()
  const micAccess = useMicAccess()
  const startedRef = useRef(false)
  const pitchResolvedRef = useRef(false)

  const isPitch = round.type === "pitch"
  const pitchQuestion = round.question.type === "pitch" ? round.question : null
  const isFeedback = roundFeedback !== null

  const targetFrequency = useMemo(() => {
    if (!pitchQuestion) return null
    return noteToFrequency(pitchQuestion.targetNote, DEFAULT_OCTAVE)
  }, [pitchQuestion])

  const pitchEnabled =
    isPitch && roundReady && micAccess.isReady && !pitchResolvedRef.current && !isFeedback

  const { reading, detectedNote, cents, confidence, rms, hasActiveSound } =
    usePitchDetector({
    enabled: pitchEnabled,
    targetFrequency,
    deviceId: micAccess.selectedDeviceId || null,
  })

  const holdLock = useSingHoldLock({
    enabled: pitchEnabled,
    targetNote: pitchQuestion?.targetNote ?? null,
    frequency: reading?.frequency ?? null,
    detectedNote,
    confidence,
    rms,
    hasActiveSound,
  })

  useEffect(() => {
    pitchResolvedRef.current = false
    startedRef.current = false
  }, [round])

  useEffect(() => {
    if (startedRef.current || isFeedback) return
    startedRef.current = true

    const playRound = async () => {
      const question = round.question
      if (question.type === "ear") {
        await playSingleNote(question.targetNote, DEFAULT_OCTAVE)
      } else if (question.type === "interval") {
        await playMelodic(
          question.first,
          question.second,
          DEFAULT_OCTAVE,
          question.secondOctave
        )
      }
      onStartTimer()
    }

    void playRound()
  }, [round, playSingleNote, playMelodic, onStartTimer, isFeedback])

  const replayQuestion = () => {
    if (isFeedback) return
    const question = round.question
    if (question.type === "ear") {
      void playSingleNote(question.targetNote, DEFAULT_OCTAVE)
    } else if (question.type === "interval") {
      void playMelodic(
        question.first,
        question.second,
        DEFAULT_OCTAVE,
        question.secondOctave
      )
    }
  }

  const handleLockIn = () => {
    if (pitchResolvedRef.current || isFeedback || !pitchQuestion) return

    const locked = holdLock.lockedReading
    if (!locked) return

    pitchResolvedRef.current = true
    holdLock.confirmLockIn()

    if (
      isOnTargetPitchClass(
        locked.frequency,
        pitchQuestion.targetNote,
        SING_TOLERANCE_CENTS
      )
    ) {
      onPitchSuccess()
    } else {
      onPitchWrong(formatNoteLabel(locked.detectedNote.note))
    }
  }

  const roundTypeLabel =
    round.type === "ear"
      ? "Ear Training"
      : round.type === "interval"
        ? "Interval Training"
        : "Pitch Training"

  const choiceOptions =
    round.question.type === "ear" || round.question.type === "interval"
      ? toChoiceOptions(
          round.question,
          disabledChoiceIndices ?? undefined
        )
      : []

  const correctChoiceId =
    round.question.type === "ear"
      ? round.question.targetNote
      : round.question.type === "interval"
        ? round.question.targetIntervalId
        : null

  return (
    <div className="flex flex-col gap-6">
      <div className="sticky top-[calc(var(--header-offset,0px)+0px)] z-20 -mx-4 border-b bg-background/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <p className="font-mono text-sm font-medium">
              Round {roundNumber} / {totalRounds}
            </p>
            <p className="text-xs text-muted-foreground">{roundTypeLabel}</p>
          </div>
          <QuizTimer seconds={timerSeconds} running={timerRunning && !isFeedback} />
        </div>
      </div>

      {roundFeedback ? (
        <QuizRoundFeedbackBanner feedback={roundFeedback} />
      ) : null}

      <QuizLifelines
        isPitchRound={isPitch}
        fiftyFiftyUsed={fiftyFiftyUsed}
        guessTwiceUsed={guessTwiceUsed}
        skipsUsed={skipsUsed}
        onFiftyFifty={onFiftyFifty}
        onGuessTwice={onGuessTwice}
        onSkip={onSkip}
        disabled={!roundReady || isFeedback}
      />

      {!isPitch ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isFeedback}
              onClick={replayQuestion}
            >
              <Volume2Icon data-icon="inline-start" />
              Replay
            </Button>
          </div>
          <QuizChoiceGrid
            options={choiceOptions}
            onSelect={onSubmitChoice}
            disabled={!roundReady || isFeedback}
            selectedId={lastSelectedChoiceId}
            correctId={correctChoiceId}
            showResults={isFeedback}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {pitchQuestion ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <p className="text-sm text-muted-foreground">Sing this note</p>
              <p className="text-5xl font-semibold tracking-tight">
                {formatNoteLabel(pitchQuestion.targetNote)}
              </p>
            </div>
          ) : null}

          {!isFeedback ? (
            <MicAccessGate
              status={micAccess.status}
              error={micAccess.error}
              onRequestAccess={() => void micAccess.requestAccess()}
            >
              <SingCapturePanel
                detectedNote={detectedNote}
                frequency={reading?.frequency ?? null}
                confidence={confidence}
                cents={cents}
                hasActiveSound={hasActiveSound}
                phase={holdLock.phase}
                holdProgress={holdLock.holdProgress}
                lockedNote={holdLock.lockedNote}
                displayMode="hiddenNote"
                showDetectedNoteOnConfirm={false}
                onLockIn={handleLockIn}
                onKeepSinging={holdLock.dismissConfirm}
              />
            </MicAccessGate>
          ) : (
            <p className="text-center text-sm text-muted-foreground">
              Target was {getQuizCorrectAnswerLabel(round)}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

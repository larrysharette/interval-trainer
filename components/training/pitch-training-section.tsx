"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Volume2Icon } from "lucide-react"

import { MicAccessGate } from "@/components/tuner/mic-access-gate"
import { MicInputSettings } from "@/components/tuner/mic-input-settings"
import {
  getPitchReadoutDisplayModeFromDifficulty,
  SingCapturePanel,
} from "@/components/tuner/sing-capture-panel"
import { SingAnalysisPanel } from "@/components/tuner/sing-analysis-panel"
import { RoundProgressChart } from "@/components/training/round-progress-chart"
import { TrainingGradePanel } from "@/components/training/training-grade-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import { useMicAccess } from "@/hooks/use-mic-access"
import { usePitchDetector } from "@/hooks/use-pitch-detector"
import { usePitchTraining } from "@/hooks/use-pitch-training"
import { useSingHoldLock } from "@/hooks/use-sing-hold-lock"
import { useSingAnalysisToggle } from "@/hooks/use-sing-analysis-toggle"
import type { Difficulty } from "@/hooks/use-training-game"
import {
  formatNoteLabel,
  isOnTargetPitchClass,
} from "@/lib/audio/pitch"
import { DEFAULT_OCTAVE, noteToFrequency } from "@/lib/audio/notes"
import { SING_TOLERANCE_CENTS } from "@/lib/audio/pitch-config"
import {
  formatPitchHintDirection,
  formatPitchHintOffset,
  formatPitchHintText,
  getPitchHint,
} from "@/lib/training/pitch-hints"

export function PitchTrainingSection() {
  const micAccess = useMicAccess()
  const { previewNote } = useAudioPlayer()
  const [analysisEnabled, setAnalysisEnabled] = useSingAnalysisToggle()
  const {
    targetNote,
    phase,
    difficulty,
    stats,
    lastRoundGrade,
    setDifficulty,
    handleSuccess,
    handleMiss,
    giveUp,
  } = usePitchTraining()

  const targetFrequency = useMemo(() => {
    if (!targetNote) return null
    return noteToFrequency(targetNote, DEFAULT_OCTAVE)
  }, [targetNote])

  const pitchEnabled = phase === "playing" && micAccess.isReady

  const {
    reading,
    detectedNote,
    cents,
    confidence,
    rms,
    hasActiveSound,
    isListening,
    restartMic,
  } = usePitchDetector({
    enabled: pitchEnabled,
    targetFrequency,
    deviceId: micAccess.selectedDeviceId || null,
  })

  const holdLock = useSingHoldLock({
    enabled: pitchEnabled,
    targetNote,
    frequency: reading?.frequency ?? null,
    detectedNote,
    confidence,
    rms,
    hasActiveSound,
  })

  const resolvedRef = useRef(false)

  useEffect(() => {
    resolvedRef.current = false
  }, [targetNote])

  const handleLockIn = () => {
    if (resolvedRef.current || !targetNote) return

    const locked = holdLock.lockedReading
    if (!locked) return

    resolvedRef.current = true
    holdLock.confirmLockIn()

    if (
      isOnTargetPitchClass(
        locked.frequency,
        targetNote,
        SING_TOLERANCE_CENTS
      )
    ) {
      handleSuccess()
    } else {
      handleMiss()
    }

    holdLock.resetAttempt()
  }

  const hint =
    detectedNote && targetNote
      ? getPitchHint(targetNote, detectedNote.note)
      : null

  const displayMode = getPitchReadoutDisplayModeFromDifficulty(difficulty)

  const playPreview = () => {
    if (targetNote) {
      void previewNote(targetNote, DEFAULT_OCTAVE)
    }
  }

  return (
    <Card className="shadow-sm">
      <CardContent className="flex flex-col gap-6 pt-(--card-spacing)">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pitch-difficulty">Difficulty</Label>
            <Select
              value={difficulty}
              onValueChange={(value) => setDifficulty(value as Difficulty)}
            >
              <SelectTrigger id="pitch-difficulty" className="w-32">
                <SelectValue placeholder="Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {difficulty === "easy" ? (
            <Button type="button" variant="outline" onClick={playPreview}>
              <Volume2Icon data-icon="inline-start" />
              Preview hint
            </Button>
          ) : null}

          <Button type="button" variant="outline" onClick={giveUp}>
            Skip round
          </Button>
        </div>

        <MicAccessGate
          status={micAccess.status}
          error={micAccess.error}
          onRequestAccess={() => void micAccess.requestAccess()}
        >
          <MicInputSettings
            devices={micAccess.devices}
            selectedDeviceId={micAccess.selectedDeviceId}
            onDeviceChange={micAccess.selectDevice}
            isListening={isListening}
            onRestart={(deviceId) => void restartMic(deviceId || null)}
          />
        </MicAccessGate>

        <Separator />

        {targetNote ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <p className="text-sm text-muted-foreground">Sing this note</p>
            <p className="text-5xl font-semibold tracking-tight">
              {formatNoteLabel(targetNote)}
            </p>
          </div>
        ) : null}

        {difficulty !== "hard" && hint ? (
          <div className="rounded-none border border-border p-4 text-center">
            {difficulty === "easy" ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm font-medium">
                  {formatPitchHintDirection(hint)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatPitchHintOffset(hint)}
                </p>
              </div>
            ) : (
              <p className="text-sm font-medium">{formatPitchHintText(hint)}</p>
            )}
          </div>
        ) : null}

        {micAccess.isReady ? (
          <>
            <SingCapturePanel
              detectedNote={detectedNote}
              frequency={reading?.frequency ?? null}
              confidence={confidence}
              cents={cents}
              hasActiveSound={hasActiveSound}
              phase={holdLock.phase}
              holdProgress={holdLock.holdProgress}
              lockedNote={holdLock.lockedNote}
              displayMode={displayMode}
              showDetectedNoteOnConfirm={difficulty === "easy"}
              onLockIn={handleLockIn}
              onKeepSinging={holdLock.dismissConfirm}
            />
            <SingAnalysisPanel
              enabled={analysisEnabled}
              onEnabledChange={setAnalysisEnabled}
              micReady={pitchEnabled}
            />
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Enable your microphone to begin pitch training.
          </p>
        )}

        {phase === "correct" && lastRoundGrade ? (
          <TrainingGradePanel grade={lastRoundGrade} />
        ) : null}

        <Separator />

        <div className="flex flex-wrap gap-2">
          {stats.overallGrade ? (
            <Badge variant="secondary">
              Overall: {stats.overallGrade.letterGrade} (
              {stats.overallGrade.compositeScore})
            </Badge>
          ) : null}
          <Badge variant="outline">Correct: {stats.totalCorrect}</Badge>
          <Badge variant="outline">Wrong: {stats.totalWrong}</Badge>
        </div>

        <RoundProgressChart roundsHistory={stats.roundsHistory} />
      </CardContent>
    </Card>
  )
}

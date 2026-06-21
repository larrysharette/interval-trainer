"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { MicAccessGate } from "@/components/tuner/mic-access-gate"
import { MicInputSettings } from "@/components/tuner/mic-input-settings"
import { NotePickerGrid } from "@/components/playground/note-picker-grid"
import { SingGradePanel } from "@/components/playground/sing-grade-panel"
import { SingAnalysisPanel } from "@/components/tuner/sing-analysis-panel"
import { RootNoteSelect } from "@/components/training/root-note-select"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import { useMicAccess } from "@/hooks/use-mic-access"
import { usePitchDetector } from "@/hooks/use-pitch-detector"
import { useSingHoldLock } from "@/hooks/use-sing-hold-lock"
import { useSingAnalysisToggle } from "@/hooks/use-sing-analysis-toggle"
import {
  DEFAULT_OCTAVE,
  DEFAULT_ROOT_NOTE,
  noteToFrequency,
  type NoteName,
} from "@/lib/audio/notes"
import { Toggle } from "../ui/toggle"
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react"
import { ButtonGroup } from "../ui/button-group"

export function NotePlayground() {
  const [rootNote, setRootNote] = useState<NoteName>(DEFAULT_ROOT_NOTE)
  const [selectedNote, setSelectedNote] = useState<NoteName | null>(null)
  const [continuousRef, setContinuousRef] = useState(false)
  const [singMode, setSingMode] = useState(true)
  const [analysisEnabled, setAnalysisEnabled] = useSingAnalysisToggle()

  const { previewNote, playContinuousNote, stopContinuousNote } =
    useAudioPlayer()

  const micAccess = useMicAccess()

  const targetFrequency = useMemo(() => {
    if (!selectedNote) return null
    return noteToFrequency(selectedNote, DEFAULT_OCTAVE)
  }, [selectedNote])

  const pitchEnabled =
    singMode && micAccess.isReady && selectedNote !== null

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
    targetNote: selectedNote,
    frequency: reading?.frequency ?? null,
    detectedNote,
    confidence,
    rms,
    hasActiveSound,
  })

  const handleSelectNote = useCallback(
    async (note: NoteName) => {
      setSelectedNote(note)
      holdLock.resetAttempt()
      await previewNote(note, DEFAULT_OCTAVE)
    },
    [holdLock.resetAttempt, previewNote]
  )

  const handleContinuousToggle = useCallback((checked: boolean) => {
    setContinuousRef(checked)
  }, [])

  const handleSingToggle = useCallback((checked: boolean) => {
    setSingMode(checked)
  }, [])

  const handleLockIn = useCallback(() => {
    holdLock.confirmLockIn()
  }, [holdLock])

  useEffect(() => {
    if (!continuousRef || !selectedNote) {
      stopContinuousNote()
      return
    }

    void playContinuousNote(selectedNote, DEFAULT_OCTAVE)

    return () => {
      stopContinuousNote()
    }
  }, [continuousRef, selectedNote, playContinuousNote, stopContinuousNote])

  useEffect(() => {
    return () => {
      stopContinuousNote()
    }
  }, [stopContinuousNote])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-4">
        <RootNoteSelect value={rootNote} onChange={setRootNote} />
        <ButtonGroup>
          <Toggle
            pressed={continuousRef}
            disabled={!selectedNote}
            onPressedChange={handleContinuousToggle}
            size="sm"
            variant="outline"
          >
            {continuousRef ? <PauseIcon /> : <PlayIcon />}
          </Toggle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={holdLock.resetAttempt}
            disabled={!selectedNote}
          >
            <RotateCcwIcon />
          </Button>
        </ButtonGroup>
      </div>

      <NotePickerGrid
        rootNote={rootNote}
        selectedNote={selectedNote}
        onSelect={handleSelectNote}
      />

      {singMode ? (
        <>
          <Separator />
          <MicAccessGate
            status={micAccess.status}
            error={micAccess.error}
            onRequestAccess={() => void micAccess.requestAccess()}
          >
            <div className="flex flex-col gap-4">
              <MicInputSettings
                devices={micAccess.devices}
                selectedDeviceId={micAccess.selectedDeviceId}
                onDeviceChange={micAccess.selectDevice}
                onRestart={restartMic}
                isListening={isListening}
              />

              {selectedNote ? (
                <>
                  <SingGradePanel
                    targetNote={selectedNote}
                    detectedNote={detectedNote}
                    frequency={reading?.frequency ?? null}
                    confidence={confidence}
                    cents={cents}
                    hasActiveSound={hasActiveSound}
                    phase={holdLock.phase}
                    grade={holdLock.grade}
                    holdProgress={holdLock.holdProgress}
                    lockedNote={holdLock.lockedNote}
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
                  Select a note above to start a sing attempt.
                </p>
              )}
            </div>
          </MicAccessGate>
        </>
      ) : null}
    </div>
  )
}

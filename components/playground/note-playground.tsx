"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import {
  MicInputSettings,
  useMicInputSelection,
} from "@/components/tuner/mic-input-settings"
import { MicPermissionPrompt } from "@/components/tuner/mic-permission-prompt"
import { NotePickerGrid } from "@/components/playground/note-picker-grid"
import { SingGradePanel } from "@/components/playground/sing-grade-panel"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import { usePitchDetector } from "@/hooks/use-pitch-detector"
import { useSingTargetGrader } from "@/hooks/use-sing-target-grader"
import {
  DEFAULT_OCTAVE,
  NOTES,
  noteToFrequency,
  type NoteName,
} from "@/lib/audio/notes"
import { Toggle } from "../ui/toggle"
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react"
import { ButtonGroup } from "../ui/button-group"

export function NotePlayground() {
  const [selectedNote, setSelectedNote] = useState<NoteName | null>(null)
  const [continuousRef, setContinuousRef] = useState(false)
  const [singMode, setSingMode] = useState(true)
  const [micEnabled, setMicEnabled] = useState(false)

  const { previewNote, playContinuousNote, stopContinuousNote } =
    useAudioPlayer()

  const {
    devices,
    selectedDeviceId,
    selectDevice,
    markPermissionGranted,
    refreshDevices,
  } = useMicInputSelection()

  const targetFrequency = useMemo(() => {
    if (!selectedNote) return null
    return noteToFrequency(selectedNote, DEFAULT_OCTAVE)
  }, [selectedNote])

  const pitchEnabled = singMode && micEnabled && selectedNote !== null

  const {
    reading,
    detectedNote,
    cents,
    confidence,
    isListening,
    error,
    restartMic,
  } = usePitchDetector({
    enabled: pitchEnabled,
    targetFrequency,
    deviceId: selectedDeviceId || null,
  })

  const { phase, grade, liveSustainMs, isOnTarget, resetAttempt } =
    useSingTargetGrader({
      enabled: pitchEnabled,
      targetNote: selectedNote,
      frequency: reading?.frequency ?? null,
      detectedNote,
    })

  const handleSelectNote = useCallback(
    async (note: NoteName) => {
      setSelectedNote(note)
      resetAttempt()
      await previewNote(note, DEFAULT_OCTAVE)
    },
    [resetAttempt, previewNote]
  )

  const handleContinuousToggle = useCallback((checked: boolean) => {
    setContinuousRef(checked)
  }, [])

  const handleSingToggle = useCallback((checked: boolean) => {
    setSingMode(checked)
    if (!checked) {
      setMicEnabled(false)
    }
  }, [])

  const handleEnableMic = useCallback(() => {
    setMicEnabled(true)
    markPermissionGranted()
    void refreshDevices()
  }, [markPermissionGranted, refreshDevices])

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
            onClick={resetAttempt}
            disabled={!selectedNote}
          >
            <RotateCcwIcon />
          </Button>
        </ButtonGroup>
      </div>

      <NotePickerGrid
        notes={NOTES}
        selectedNote={selectedNote}
        onSelect={handleSelectNote}
      />

      {singMode ? (
        <>
          <Separator />
          {!micEnabled ? (
            <MicPermissionPrompt onEnable={handleEnableMic} error={error} />
          ) : (
            <>
              <MicInputSettings
                devices={devices}
                selectedDeviceId={selectedDeviceId}
                onDeviceChange={selectDevice}
                onRestart={restartMic}
                isListening={isListening}
              />

              {selectedNote ? (
                <SingGradePanel
                  targetNote={selectedNote}
                  detectedNote={detectedNote}
                  frequency={reading?.frequency ?? null}
                  confidence={confidence}
                  cents={cents}
                  phase={phase}
                  grade={grade}
                  liveSustainMs={liveSustainMs}
                  isOnTarget={isOnTarget}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Select a note above to start a sing attempt.
                </p>
              )}
            </>
          )}
        </>
      ) : null}
    </div>
  )
}

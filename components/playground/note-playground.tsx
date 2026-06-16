"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { MicAccessGate } from "@/components/tuner/mic-access-gate"
import { MicInputSettings } from "@/components/tuner/mic-input-settings"
import { NotePickerGrid } from "@/components/playground/note-picker-grid"
import { SingGradePanel } from "@/components/playground/sing-grade-panel"
import { RootNoteSelect } from "@/components/training/root-note-select"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { useAudioPlayer } from "@/hooks/use-audio-player"
import { useMicAccess } from "@/hooks/use-mic-access"
import { usePitchDetector } from "@/hooks/use-pitch-detector"
import { useSingTargetGrader } from "@/hooks/use-sing-target-grader"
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
    isListening,
    restartMic,
  } = usePitchDetector({
    enabled: pitchEnabled,
    targetFrequency,
    deviceId: micAccess.selectedDeviceId || null,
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
  }, [])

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
            onClick={resetAttempt}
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
            </div>
          </MicAccessGate>
        </>
      ) : null}
    </div>
  )
}

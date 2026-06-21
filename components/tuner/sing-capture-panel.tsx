"use client"

import {
  getPitchReadoutDisplayModeFromDifficulty,
  PitchReadout,
  type PitchReadoutDisplayMode,
} from "@/components/tuner/pitch-readout"
import { HoldProgressRing } from "@/components/tuner/hold-progress-ring"
import { SingLockInPrompt } from "@/components/tuner/sing-lock-in-prompt"
import { TunerGauge } from "@/components/tuner/tuner-gauge"
import type { HoldLockPhase } from "@/hooks/use-sing-hold-lock"
import type { DetectedNote } from "@/lib/audio/pitch"
import type { NoteName } from "@/lib/audio/notes"

type SingCapturePanelProps = {
  detectedNote: DetectedNote | null
  frequency: number | null
  confidence: number
  cents: number
  hasActiveSound: boolean
  phase: HoldLockPhase
  holdProgress: number
  lockedNote?: NoteName | null
  displayMode?: PitchReadoutDisplayMode
  showDetectedNoteOnConfirm?: boolean
  onLockIn: () => void
  onKeepSinging: () => void
}

export function SingCapturePanel({
  detectedNote,
  frequency,
  confidence,
  cents,
  hasActiveSound,
  phase,
  holdProgress,
  lockedNote = null,
  displayMode = "full",
  showDetectedNoteOnConfirm = false,
  onLockIn,
  onKeepSinging,
}: SingCapturePanelProps) {
  const isHolding = phase === "holding"
  const showConfirm = phase === "confirm"

  return (
    <div className="flex flex-col gap-4 rounded-none border border-border p-4">
      <PitchReadout
        detectedNote={detectedNote}
        frequency={frequency}
        confidence={confidence}
        showFrequency={displayMode === "full"}
        displayMode={displayMode}
      />

      {displayMode !== "confidenceOnly" ? (
        <TunerGauge cents={cents} hasSignal={hasActiveSound} />
      ) : null}

      <HoldProgressRing progress={holdProgress} visible={isHolding} />

      {showConfirm ? (
        <SingLockInPrompt
          detectedNote={lockedNote}
          showDetectedNote={showDetectedNoteOnConfirm}
          onLockIn={onLockIn}
          onKeepSinging={onKeepSinging}
        />
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          {phase === "idle"
            ? "Start singing when you're ready"
            : isHolding
              ? "Keep singing steadily to fill the ring"
              : phase === "completed"
                ? "Answer locked in"
                : "Sing the target note"}
        </p>
      )}
    </div>
  )
}

export { getPitchReadoutDisplayModeFromDifficulty }

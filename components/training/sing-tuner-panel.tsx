"use client"

import { PitchReadout } from "@/components/tuner/pitch-readout"
import { TunerGauge } from "@/components/tuner/tuner-gauge"
import { formatNoteLabel } from "@/lib/audio/pitch"
import type { DetectedNote } from "@/lib/audio/pitch"
import type { NoteName } from "@/lib/audio/notes"

type SingTunerPanelProps = {
  prompt: string
  detectedNote: DetectedNote | null
  frequency: number | null
  confidence: number
  cents: number
  lockedNote?: NoteName | null
  isHoldingNote?: boolean
  holdSecondsRemaining?: number | null
}

export function SingTunerPanel({
  prompt,
  detectedNote,
  frequency,
  confidence,
  cents,
  lockedNote = null,
  isHoldingNote = false,
  holdSecondsRemaining = null,
}: SingTunerPanelProps) {
  const sungNote: NoteName | null = detectedNote?.note ?? null
  const showHoldCountdown =
    isHoldingNote &&
    holdSecondsRemaining !== null &&
    holdSecondsRemaining > 0

  return (
    <div className="flex flex-col gap-4 rounded-none border border-border p-4">
      <p className="text-sm font-medium">{prompt}</p>
      <p className="text-xs text-muted-foreground">
        Hold any note steady to lock in your guess. Octave doesn&apos;t matter
        — only the note name.
      </p>

      <PitchReadout
        detectedNote={detectedNote}
        frequency={frequency}
        confidence={confidence}
        showFrequency={false}
      />

      <TunerGauge cents={cents} hasSignal={Boolean(frequency)} />

      {showHoldCountdown ? (
        <div className="flex flex-col items-center gap-1 py-1">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Keep holding
          </p>
          <p className="text-6xl font-semibold tabular-nums tracking-tight">
            {holdSecondsRemaining}
          </p>
        </div>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        {showHoldCountdown && sungNote ? (
          <>Hold {formatNoteLabel(sungNote)} steady to lock in your answer</>
        ) : lockedNote && !isHoldingNote ? (
          <>Submitted {formatNoteLabel(lockedNote)} — sing again to guess another note</>
        ) : sungNote ? (
          <>Sing the note you want to guess — {formatNoteLabel(sungNote)} detected</>
        ) : (
          <>Start singing when you&apos;re ready</>
        )}
      </p>
    </div>
  )
}

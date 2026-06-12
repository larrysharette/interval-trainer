"use client"

import { Progress } from "@/components/ui/progress"
import { formatNoteLabel } from "@/lib/audio/pitch"
import type { DetectedNote } from "@/lib/audio/pitch"

type PitchReadoutProps = {
  detectedNote: DetectedNote | null
  frequency: number | null
  confidence: number
  targetLabel?: string | null
  showFrequency?: boolean
}

export function PitchReadout({
  detectedNote,
  frequency,
  confidence,
  targetLabel,
  showFrequency = true,
}: PitchReadoutProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      {targetLabel ? (
        <p className="text-sm text-muted-foreground">Target: {targetLabel}</p>
      ) : null}
      <p className="text-5xl font-semibold tracking-tight">
        {detectedNote ? formatNoteLabel(detectedNote.note) : "—"}
      </p>
      {showFrequency ? (
        <p className="font-mono text-sm text-muted-foreground">
          {frequency ? `${frequency.toFixed(1)} Hz` : "No signal"}
        </p>
      ) : null}
      <div className="flex w-full max-w-xs flex-col gap-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Confidence</span>
          <span>{Math.round(confidence * 100)}%</span>
        </div>
        <Progress value={confidence * 100} />
      </div>
    </div>
  )
}

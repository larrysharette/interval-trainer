"use client"

import { Progress } from "@/components/ui/progress"
import { formatNoteLabel } from "@/lib/audio/pitch"
import type { DetectedNote } from "@/lib/audio/pitch"

export type PitchReadoutDisplayMode =
  | "full"
  | "tunerOnly"
  | "confidenceOnly"
  | "hiddenNote"

type PitchReadoutProps = {
  detectedNote: DetectedNote | null
  frequency: number | null
  confidence: number
  targetLabel?: string | null
  showFrequency?: boolean
  displayMode?: PitchReadoutDisplayMode
}

export function PitchReadout({
  detectedNote,
  frequency,
  confidence,
  targetLabel,
  showFrequency = true,
  displayMode = "full",
}: PitchReadoutProps) {
  const showNoteName =
    displayMode === "full" &&
    detectedNote !== null
  const showHz =
    showFrequency &&
    displayMode === "full"
  const showConfidence =
    displayMode === "full" ||
    displayMode === "tunerOnly" ||
    displayMode === "hiddenNote" ||
    displayMode === "confidenceOnly"

  if (displayMode === "confidenceOnly") {
    return (
      <div className="flex w-full max-w-xs flex-col gap-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Confidence</span>
          <span>{Math.round(confidence * 100)}%</span>
        </div>
        <Progress value={confidence * 100} />
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      {targetLabel ? (
        <p className="text-sm text-muted-foreground">Target: {targetLabel}</p>
      ) : null}
      {displayMode === "full" ? (
        <p
          className={`min-h-12 text-5xl font-semibold tracking-tight ${
            showNoteName ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          {showNoteName ? formatNoteLabel(detectedNote!.note) : "—"}
        </p>
      ) : displayMode === "hiddenNote" ? (
        <div className="min-h-12" aria-hidden />
      ) : null}
      {showHz ? (
        <p className="font-mono text-sm text-muted-foreground">
          {frequency ? `${frequency.toFixed(1)} Hz` : "No signal"}
        </p>
      ) : null}
      {showConfidence ? (
        <div className="flex w-full max-w-xs flex-col gap-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Confidence</span>
            <span>{Math.round(confidence * 100)}%</span>
          </div>
          <Progress value={confidence * 100} />
        </div>
      ) : null}
    </div>
  )
}

function getPitchReadoutDisplayModeFromDifficulty(
  difficulty: "easy" | "medium" | "hard"
): PitchReadoutDisplayMode {
  if (difficulty === "easy") return "full"
  if (difficulty === "medium") return "tunerOnly"
  return "confidenceOnly"
}

export { getPitchReadoutDisplayModeFromDifficulty }

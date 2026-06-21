"use client"

import { PitchReadout } from "@/components/tuner/pitch-readout"
import { HoldProgressRing } from "@/components/tuner/hold-progress-ring"
import { SingLockInPrompt } from "@/components/tuner/sing-lock-in-prompt"
import { TunerGauge } from "@/components/tuner/tuner-gauge"
import { Badge } from "@/components/ui/badge"
import { formatNoteLabel } from "@/lib/audio/pitch"
import type { DetectedNote } from "@/lib/audio/pitch"
import type { NoteName } from "@/lib/audio/notes"
import {
  formatReactionTime,
  formatSustainDuration,
  type SingGrade,
} from "@/lib/playground/grading"
import type { HoldLockPhase } from "@/hooks/use-sing-hold-lock"

type SingGradePanelProps = {
  targetNote: NoteName
  detectedNote: DetectedNote | null
  frequency: number | null
  confidence: number
  cents: number
  hasActiveSound: boolean
  phase: HoldLockPhase
  grade: SingGrade | null
  holdProgress: number
  lockedNote?: NoteName | null
  onLockIn: () => void
  onKeepSinging: () => void
}

function gradeBadgeVariant(
  letter: SingGrade["letterGrade"]
): "default" | "secondary" | "destructive" | "outline" {
  if (letter === "A" || letter === "B") return "default"
  if (letter === "C" || letter === "D") return "secondary"
  return "destructive"
}

export function SingGradePanel({
  targetNote,
  detectedNote,
  frequency,
  confidence,
  cents,
  hasActiveSound,
  phase,
  grade,
  holdProgress,
  lockedNote = null,
  onLockIn,
  onKeepSinging,
}: SingGradePanelProps) {
  const targetLabel = formatNoteLabel(targetNote)
  const isHolding = phase === "holding"
  const showConfirm = phase === "confirm"

  return (
    <div className="flex flex-col gap-4 rounded-none border border-border p-4">
      <p className="text-sm font-medium">
        Sing {targetLabel} — hold steady for 2 seconds, then lock in your
        answer.
      </p>

      <PitchReadout
        detectedNote={detectedNote}
        frequency={frequency}
        confidence={confidence}
        targetLabel={targetLabel}
        showFrequency={false}
        displayMode="full"
      />

      <TunerGauge cents={cents} hasSignal={hasActiveSound} />

      <HoldProgressRing progress={holdProgress} visible={isHolding} />

      {showConfirm ? (
        <SingLockInPrompt
          detectedNote={lockedNote}
          showDetectedNote
          onLockIn={onLockIn}
          onKeepSinging={onKeepSinging}
        />
      ) : phase === "idle" ? (
        <p className="text-center text-sm text-muted-foreground">
          Sing {targetLabel} when you&apos;re ready…
        </p>
      ) : isHolding ? (
        <p className="text-center text-sm text-muted-foreground">
          Keep singing steadily to fill the ring
        </p>
      ) : (
        <p className="text-center text-sm text-muted-foreground">&nbsp;</p>
      )}

      {phase === "completed" && grade ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-3">
              <p className="text-5xl font-semibold tabular-nums">
                {grade.compositeScore}
              </p>
              <Badge
                variant={gradeBadgeVariant(grade.letterGrade)}
                className="px-3 py-1 text-lg"
              >
                {grade.letterGrade}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">Composite score</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-md border border-border p-3">
              <p className="text-xs text-muted-foreground">Reaction time</p>
              <p className="font-medium tabular-nums">
                {formatReactionTime(grade.reactionTimeMs)}
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-xs text-muted-foreground">Sustain duration</p>
              <p className="font-medium tabular-nums">
                {formatSustainDuration(grade.sustainDurationMs)}
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-xs text-muted-foreground">Avg cents error</p>
              <p className="font-medium tabular-nums">
                ±{grade.avgCentsError.toFixed(0)}¢
              </p>
            </div>
            <div className="rounded-md border border-border p-3">
              <p className="text-xs text-muted-foreground">In tune (±10¢)</p>
              <p className="font-medium tabular-nums">
                {grade.inZonePercent.toFixed(0)}%
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

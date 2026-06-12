"use client"

import { PitchReadout } from "@/components/tuner/pitch-readout"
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
import type { GraderPhase } from "@/hooks/use-sing-target-grader"

type SingGradePanelProps = {
  targetNote: NoteName
  detectedNote: DetectedNote | null
  frequency: number | null
  confidence: number
  cents: number
  phase: GraderPhase
  grade: SingGrade | null
  liveSustainMs: number
  isOnTarget: boolean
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
  phase,
  grade,
  liveSustainMs,
  isOnTarget,
}: SingGradePanelProps) {
  const targetLabel = formatNoteLabel(targetNote)

  return (
    <div className="flex flex-col gap-4 rounded-none border border-border p-4">
      <p className="text-sm font-medium">
        Sing {targetLabel} — we&apos;ll grade how quickly you hit it and how
        long you hold it in tune.
      </p>

      <PitchReadout
        detectedNote={detectedNote}
        frequency={frequency}
        confidence={confidence}
        targetLabel={targetLabel}
        showFrequency={false}
      />

      <TunerGauge cents={cents} hasSignal={Boolean(frequency)} />

      {phase === "attempting" ? (
        <p className="text-center text-sm text-muted-foreground">
          Sing{" "}
          <span className="mr-1 font-medium text-foreground">
            {targetLabel}
          </span>{" "}
          when you&apos;re ready…
        </p>
      ) : null}

      {phase === "sustaining" ? (
        <div className="flex flex-col items-center gap-1 py-1">
          <p className="text-xs tracking-wide text-muted-foreground uppercase">
            {isOnTarget ? "Holding" : "Keep singing"}
          </p>
          <p className="text-4xl font-semibold tracking-tight tabular-nums">
            {formatSustainDuration(liveSustainMs)}
          </p>
          <p className="text-sm text-muted-foreground">
            {isOnTarget
              ? "Stay on target for a higher score"
              : "Get back on target to keep your streak"}
          </p>
        </div>
      ) : null}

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

"use client"

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react"

import type { GuessDirection } from "@/lib/training/distance"
import { cn } from "@/lib/utils"

type TrainingClueBannerProps = {
  clue: GuessDirection | null
  mode?: "note" | "interval"
}

export function TrainingClueBanner({
  clue,
  mode = "note",
}: TrainingClueBannerProps) {
  if (!clue) return null

  const isHigher = clue === "higher"

  const label =
    mode === "interval"
      ? isHigher
        ? "Too wide"
        : "Too narrow"
      : isHigher
        ? "Too high"
        : "Too low"

  const hint =
    mode === "interval"
      ? isHigher
        ? "try a narrower interval further left in the grid"
        : "try a wider interval further right in the grid"
      : isHigher
        ? "try a note further right in the grid"
        : "try a note further left in the grid"

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium",
        isHigher
          ? "border-warning/30 bg-warning/10 text-warning-foreground"
          : "border-border bg-muted text-muted-foreground"
      )}
    >
      {isHigher ? (
        <ArrowUpIcon className="size-4" aria-hidden />
      ) : (
        <ArrowDownIcon className="size-4" aria-hidden />
      )}
      <span>{label}</span>
      <span className="text-xs font-normal opacity-80">— {hint}</span>
    </div>
  )
}
